import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const totalLogs = await prisma.analyticsLog.count();
    const pageviews = await prisma.analyticsLog.count({ where: { eventType: 'pageview' } });
    const productViews = await prisma.analyticsLog.count({ where: { eventType: 'product_view' } });
    const cartAdditions = await prisma.analyticsLog.count({ where: { eventType: 'add_to_cart' } });
    const cookieOptIns = await prisma.analyticsLog.count({ where: { eventType: 'cookie_consent' } });

    // Device breakdown
    const mobileViews = await prisma.analyticsLog.count({ where: { device: 'mobile' } });
    const tabletViews = await prisma.analyticsLog.count({ where: { device: 'tablet' } });
    const desktopViews = await prisma.analyticsLog.count({ where: { device: 'desktop' } });

    // Recent events log
    const recentEvents = await prisma.analyticsLog.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' }
    });

    // Orders total for conversion calculation
    const totalOrders = await prisma.order.count();
    const totalRevenueRaw = await prisma.order.aggregate({
      _sum: { total: true }
    });

    const conversionRate = pageviews > 0 ? ((totalOrders / pageviews) * 100).toFixed(2) : '0.00';

    return NextResponse.json({
      summary: {
        totalLogs,
        pageviews,
        productViews,
        cartAdditions,
        cookieOptIns,
        totalOrders,
        totalRevenue: totalRevenueRaw._sum.total || 0,
        conversionRate: `${conversionRate}%`,
        deviceBreakdown: {
          mobile: mobileViews,
          tablet: tabletViews,
          desktop: desktopViews
        }
      },
      recentEvents
    });
  } catch (error) {
    console.error('Failed to load admin analytics:', error);
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 });
  }
}
