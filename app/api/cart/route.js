import prisma from '@/lib/prisma';
export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';
import { calculateCartPricing, normalizeVolume } from '@/lib/pricing';

function getSessionId(cookieStore) {
    let sessionId = cookieStore.get('cart_session')?.value;
    if (!sessionId) {
        sessionId = uuidv4();
    }
    return sessionId;
}

function parseImages(raw, productId) {
    try {
        return typeof raw === 'string' ? JSON.parse(raw) : (raw || []);
    } catch (e) {
        console.error(`Failed to parse images for product ${productId}:`, e);
        return [];
    }
}

export async function GET() {
    try {
        const cookieStore = await cookies();
        const sessionId = cookieStore.get('cart_session')?.value;

        if (!sessionId) {
            return NextResponse.json({
                items: [],
                subtotal: 0,
                collectionDiscount: 0,
                total: 0,
                collectionBreakdown: [],
                hasCollectiveDiscount: false,
                minItemsForDiscount: 3,
                discountPercent: 20,
                count: 0,
                lineCount: 0,
            });
        }

        const items = await prisma.cartItem.findMany({
            where: { sessionId },
            include: { product: { include: { category: true } } },
            orderBy: { createdAt: 'desc' },
        });

        const parsed = items.map(item => ({
            ...item,
            volume: normalizeVolume(item.volume),
            product: {
                ...item.product,
                images: parseImages(item.product.images, item.productId),
            },
        }));

        const pricing = calculateCartPricing(parsed);
        const totalUnits = parsed.reduce((sum, item) => sum + item.quantity, 0);

        return NextResponse.json({
            items: pricing.items,
            subtotal: pricing.subtotal,
            collectionDiscount: pricing.collectionDiscount,
            total: pricing.discountedSubtotal,
            collectionBreakdown: pricing.collectionBreakdown,
            hasCollectiveDiscount: pricing.hasCollectiveDiscount,
            minItemsForDiscount: pricing.minItemsForDiscount,
            discountPercent: pricing.discountPercent,
            count: totalUnits,
            lineCount: parsed.length,
        });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const cookieStore = await cookies();
        const body = await request.json();
        const sessionId = getSessionId(cookieStore);

        // Support batch add (e.g. "Add Collection Bundle") as well as single item add
        const requestedItems = Array.isArray(body.items) && body.items.length > 0
            ? body.items
            : [{ productId: body.productId, quantity: body.quantity ?? 1, volume: body.volume }];

        const savedItems = [];
        for (const reqItem of requestedItems) {
            const productId = parseInt(reqItem.productId, 10);
            const quantity = Math.max(1, parseInt(reqItem.quantity, 10) || 1);
            const volume = normalizeVolume(reqItem.volume);

            if (!productId || Number.isNaN(productId)) {
                return NextResponse.json({ error: 'Invalid productId' }, { status: 400 });
            }

            const existing = await prisma.cartItem.findUnique({
                where: { sessionId_productId_volume: { sessionId, productId, volume } },
            });

            let item;
            if (existing) {
                item = await prisma.cartItem.update({
                    where: { id: existing.id },
                    data: { quantity: existing.quantity + quantity },
                    include: { product: true },
                });
            } else {
                item = await prisma.cartItem.create({
                    data: { sessionId, productId, volume, quantity },
                    include: { product: true },
                });
            }
            savedItems.push(item);
        }

        const response = NextResponse.json({
            item: savedItems[0],
            items: savedItems,
            message: savedItems.length > 1 ? `Added ${savedItems.length} fragrances to cart` : 'Added to cart',
        });
        response.cookies.set('cart_session', sessionId, {
            httpOnly: true,
            maxAge: 60 * 60 * 24 * 30, // 30 days
            path: '/',
        });

        return response;
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(request) {
    try {
        const cookieStore = await cookies();
        const sessionId = cookieStore.get('cart_session')?.value;
        if (!sessionId) {
            return NextResponse.json({ error: 'No cart session' }, { status: 400 });
        }

        const { itemId, quantity, volume } = await request.json();
        const parsedId = parseInt(itemId, 10);
        const existing = await prisma.cartItem.findFirst({
            where: { id: parsedId, sessionId },
        });
        if (!existing) {
            return NextResponse.json({ error: 'Cart item not found' }, { status: 404 });
        }

        if (quantity <= 0) {
            await prisma.cartItem.delete({ where: { id: existing.id } });
            return NextResponse.json({ message: 'Item removed' });
        }

        const nextVolume = volume ? normalizeVolume(volume) : existing.volume;
        if (nextVolume !== existing.volume) {
            const target = await prisma.cartItem.findUnique({
                where: {
                    sessionId_productId_volume: {
                        sessionId,
                        productId: existing.productId,
                        volume: nextVolume,
                    },
                },
            });
            if (target) {
                const merged = await prisma.cartItem.update({
                    where: { id: target.id },
                    data: { quantity: target.quantity + Math.max(1, parseInt(quantity, 10) || existing.quantity) },
                });
                await prisma.cartItem.delete({ where: { id: existing.id } });
                return NextResponse.json({ item: merged });
            }
        }

        const item = await prisma.cartItem.update({
            where: { id: existing.id },
            data: {
                quantity: Math.max(1, parseInt(quantity, 10) || existing.quantity),
                volume: nextVolume,
            },
        });

        return NextResponse.json({ item });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        const cookieStore = await cookies();
        const sessionId = cookieStore.get('cart_session')?.value;
        if (!sessionId) {
            return NextResponse.json({ error: 'No cart session' }, { status: 400 });
        }

        const { searchParams } = new URL(request.url);
        const itemId = searchParams.get('itemId');

        if (itemId) {
            await prisma.cartItem.deleteMany({
                where: { id: parseInt(itemId, 10), sessionId },
            });
        } else {
            await prisma.cartItem.deleteMany({ where: { sessionId } });
        }

        return NextResponse.json({ message: 'Removed from cart' });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
