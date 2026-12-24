import prisma from '@/lib/prisma';
export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET() {
    try {
        const categories = await prisma.category.findMany({
            include: {
                _count: {
                    select: { products: true }
                }
            },
            orderBy: { id: 'asc' }
        });
        return NextResponse.json({ categories });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    const denied = await requireAdmin();
    if (denied) return denied;
    try {
        const body = await request.json();
        const { name, slug, description, image } = body;

        const category = await prisma.category.create({
            data: { name, slug, description, image }
        });

        return NextResponse.json({ success: true, category });
    } catch (error) {
        console.error('Categories POST error:', error);
        return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
    }
}

