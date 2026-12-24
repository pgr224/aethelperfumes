import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';

export async function POST(req) {
  // Rate limit: 30 analytics events per minute per IP
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() || 'unknown';
  const { allowed } = rateLimit(`analytics:${ip}`, 30, 60000);
  if (!allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const { eventType, path, productId, sessionId, referrer, userAgent, device, metadata } = body;

    if (!eventType) {
      return NextResponse.json({ error: 'eventType required' }, { status: 400 });
    }

    const log = await prisma.analyticsLog.create({
      data: {
        eventType,
        path: path || null,
        productId: productId ? parseInt(productId, 10) : null,
        sessionId: sessionId || null,
        referrer: referrer || null,
        userAgent: userAgent || null,
        device: device || 'desktop',
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });

    return NextResponse.json({ success: true, logId: log.id });
  } catch (error) {
    console.error('Analytics logging error:', error);
    return NextResponse.json({ error: 'Failed to record analytics' }, { status: 500 });
  }
}
