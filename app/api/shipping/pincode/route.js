import { NextResponse } from 'next/server';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const pincode = searchParams.get('pincode');

  if (!pincode || !/^\d{6}$/.test(pincode)) {
    return NextResponse.json({
      serviceable: false,
      message: 'Please enter a valid 6-digit Indian PIN code.'
    }, { status: 400 });
  }

  // Simulated serviceability rules engine for Indian logistics (Delhivery, Shiprocket, SpeedPost)
  const isMetro = ['110', '400', '560', '600', '700', '500', '380'].some(prefix => pincode.startsWith(prefix));
  
  return NextResponse.json({
    serviceable: true,
    pincode,
    estimatedDays: isMetro ? '2-3 Business Days' : '4-6 Business Days',
    couriers: [
      { name: 'Delhivery Express', codAvailable: true, prepaidAvailable: true },
      { name: 'Shiprocket Direct', codAvailable: true, prepaidAvailable: true },
      { name: 'India Post SpeedPost', codAvailable: false, prepaidAvailable: true }
    ],
    codAvailable: true,
    shippingCost: isMetro ? 0 : 50,
    message: isMetro ? 'Free Express Delivery Available!' : 'Standard Serviceable Location.'
  });
}
