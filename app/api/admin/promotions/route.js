import prisma from '@/lib/prisma';
export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET() {
    const denied = await requireAdmin();
    if (denied) return denied;
    try {
        const promotions = await prisma.promotion.findMany({
            orderBy: { startDate: 'desc' }
        });
        return NextResponse.json({ promotions });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    const denied = await requireAdmin();
    if (denied) return denied;
    try {
        const body = await request.json();
        const { name, description, discountPercentage, categoryId, startDate, endDate, bannerTitle, bannerSubtitle, bannerImage } = body;

        const promotion = await prisma.promotion.create({
            data: {
                name,
                description,
                discountPercentage: parseFloat(discountPercentage),
                categoryId: categoryId ? parseInt(categoryId) : null,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                bannerTitle,
                bannerSubtitle,
                bannerImage,
                status: 'scheduled'
            }
        });

        return NextResponse.json({ promotion });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

