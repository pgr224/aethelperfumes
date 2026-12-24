import prisma from '@/lib/prisma';
export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET() {
    try {
        const posts = await prisma.blogPost.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json({ posts });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    const denied = await requireAdmin();
    if (denied) return denied;
    try {
        const body = await request.json();
        const { title, slug, excerpt, content, image, author, id } = body;

        const postData = {
            title,
            slug: slug || title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
            excerpt,
            content,
            image,
            author: author || "Editorial Team"
        };

        let post;
        if (id) {
            post = await prisma.blogPost.update({
                where: { id },
                data: postData
            });
        } else {
            post = await prisma.blogPost.create({
                data: postData
            });
        }

        return NextResponse.json({ success: true, post });
    } catch (error) {
        console.error('Blog API Error:', error);
        return NextResponse.json({ error: 'Failed to save blog post' }, { status: 500 });
    }
}

export async function DELETE(request) {
    const denied = await requireAdmin();
    if (denied) return denied;
    try {
        const { searchParams } = new URL(request.url);
        const id = parseInt(searchParams.get('id'));
        await prisma.blogPost.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Blog DELETE error:', error);
        return NextResponse.json({ error: 'Failed to delete blog post' }, { status: 500 });
    }
}

