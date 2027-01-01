import prisma from '@/lib/prisma';
export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';

const SENSITIVE_KEY_PATTERN = /(secret|password|token|apikey|api_key|private|webhook_secret)/i;

export async function GET() {
    try {
        const denied = await requireAdmin();
        const isAdmin = !denied;

        const settings = await prisma.siteSetting.findMany();
        const settingsMap = settings.reduce((acc, current) => {
            if (!isAdmin && SENSITIVE_KEY_PATTERN.test(current.key)) {
                return acc;
            }
            acc[current.key] = current.value;
            return acc;
        }, {});

        const defaultSettings = {
            site_name: 'AETHEL PARFUMS',
            tagline: 'Secret for a Luxurious Life',
            currency: 'INR',
            currencySymbol: '₹',
            paymentMethod: 'upi',
            gatewayMode: 'test',
            taxRate: '18',
            shippingDomestic: '0',
            freeShippingThreshold: '2500',
            sampleShippingRate: '99',
            shippingCountryOnly: 'IN',
            storeStatus: 'active',
            contactEmail: 'concierge@aethelparfums.com',
        };

        return NextResponse.json({
            settings: { ...defaultSettings, ...settingsMap },
        });
    } catch (error) {
        console.error('Settings GET error:', error);
        return NextResponse.json({ error: 'Failed to load settings' }, { status: 500 });
    }
}

export async function POST(request) {
    const denied = await requireAdmin();
    if (denied) return denied;
    try {
        const body = await request.json();

        const updates = Object.entries(body).map(([key, value]) => {
            return prisma.siteSetting.upsert({
                where: { key },
                update: { value: String(value) },
                create: { key, value: String(value) },
            });
        });

        await prisma.$transaction(updates);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Settings POST error:', error);
        return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
    }
}
