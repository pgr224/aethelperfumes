import { NextResponse } from 'next/server';

const METRO_PREFIXES = ['110', '400', '560', '600', '700', '500', '380', '411'];
const ZONE_MAP = {
  '1': 'North India (Delhi NCR, PB, HR, HP, J&K)',
  '2': 'North India (UP, Uttarakhand)',
  '3': 'West India (Rajasthan, Gujarat)',
  '4': 'West India (Maharashtra, Goa, MP, CG)',
  '5': 'South India (Telangana, AP, Karnataka)',
  '6': 'South India (Tamil Nadu, Kerala)',
  '7': 'East & North-East India (WB, Odisha, Assam)',
  '8': 'East India (Bihar, Jharkhand)',
};

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const country = (searchParams.get('country') || 'IN').toUpperCase();
  const pincode = (searchParams.get('pincode') || '').trim();

  if (country !== 'IN') {
    return NextResponse.json({
      serviceable: false,
      countryOnlyView: true,
      message: 'Shipping is available within India. International visitors may browse our online catalogue.'
    }, { status: 400 });
  }

  if (!pincode || !/^[1-8]\d{5}$/.test(pincode)) {
    return NextResponse.json({
      serviceable: false,
      message: 'Please enter a valid 6-digit Indian PIN code (starting with 1–8).'
    }, { status: 400 });
  }

  const isMetro = METRO_PREFIXES.some((prefix) => pincode.startsWith(prefix));
  const isRemote = pincode.startsWith('79') || pincode.startsWith('19') || pincode.startsWith('744');
  const zone = ZONE_MAP[pincode[0]] || 'India';

  return NextResponse.json({
    serviceable: true,
    country: 'IN',
    pincode,
    zone,
    isMetro,
    estimatedDays: isMetro ? '2–3 Business Days' : isRemote ? '6–8 Business Days' : '4–6 Business Days',
    couriers: [
      { name: 'Delhivery Express', codAvailable: !isRemote, prepaidAvailable: true },
      { name: 'Shiprocket Direct', codAvailable: !isRemote, prepaidAvailable: true },
      { name: 'India Post SpeedPost', codAvailable: false, prepaidAvailable: true },
    ],
    codAvailable: !isRemote,
    shippingCost: isMetro ? 0 : isRemote ? 120 : 50,
    freeShippingThreshold: 2500,
    message: isMetro
      ? 'Free Express Pan-India Delivery Available!'
      : isRemote
        ? 'Serviceable via Prepaid Express Air.'
        : 'Serviceable Location across India.',
  });
}
