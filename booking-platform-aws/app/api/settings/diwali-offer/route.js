import { NextResponse } from 'next/server';
import { getItem, putItem } from '@/lib/aws/dynamo';

export const dynamic = 'force-dynamic'; // Zero ISR writes; cached 24h via Vercel-CDN-Cache-Control

const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
  'CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800'
};

let memoryCache = { data: null, ts: 0 };
const MEMORY_TTL_MS = 30 * 60 * 1000;

const DEFAULT_SETTINGS = {
  isVisible: true,
  leftText: "🎉 1st Jan, Jan & Feb Special: 30%–70% OFF + Extra 20% OFF Couple Bookings & 1 Free Dedicated Song!",
  rightText: "Use Code: NEWYEAR27 →",
  couponCode: "NEWYEAR27",
  discountPercent: 20,
  minBookingValue: 10000,
  campaignName: "1st Jan, Jan & Feb + Couple Booking Offer",
  formHeading: "1st Jan, Jan & Feb + Couple Booking Offer 🎉💕",
  supportingMessage: "Lock Your New Year, Jan–Feb Wedding or Couple Date & Get 1 Complimentary Song Dedicated Just for You!",
  offerHighlight: "Enjoy 30%–70% savings, extra 20% OFF couple bookings (code COUPLE20), plus 1 complimentary dedicated song for the couple.",
  ctaText: "UNLOCK MY OFFER & LOCK DATE",
  startDate: "2026-12-31",
  expiryDate: "2027-02-28"
};

export async function GET() {
  const now = Date.now();
  if (memoryCache.data && (now - memoryCache.ts < MEMORY_TTL_MS)) {
    return NextResponse.json(memoryCache.data, { headers: CACHE_HEADERS });
  }

  try {
    const item = await getItem('settings', { key: 'diwali_offer' });
    if (!item?.value) {
      return NextResponse.json(DEFAULT_SETTINGS, { headers: CACHE_HEADERS });
    }
    const parsedConfig = typeof item.value === 'string' ? JSON.parse(item.value) : item.value;

    // Sanitize any legacy DIW100 / XMAS15 or outdated Christmas/Diwali strings from old DB records
    if (!parsedConfig.couponCode || parsedConfig.couponCode === 'DIW100' || parsedConfig.couponCode === 'XMAS15') {
      parsedConfig.couponCode = 'NEWYEAR27';
    }
    if (parsedConfig.rightText && (parsedConfig.rightText.includes('DIW100') || parsedConfig.rightText.includes('XMAS15'))) {
      parsedConfig.rightText = 'Use Code: NEWYEAR27 →';
    }
    if (parsedConfig.leftText && (parsedConfig.leftText.includes('Diwali') || parsedConfig.leftText.includes('Christmas') || parsedConfig.leftText.includes('First Booking'))) {
      parsedConfig.leftText = '🎉 1st Jan, Jan & Feb Special: 30%–70% OFF + Extra 20% OFF Couple Bookings & 1 Free Dedicated Song!';
    }

    const resultPayload = {
      ...DEFAULT_SETTINGS,
      ...parsedConfig,
      isVisible: typeof data.is_visible === 'boolean' ? data.is_visible : true,
      updatedAt: data.updated_at
    };
    memoryCache = { data: resultPayload, ts: now };

    return NextResponse.json(resultPayload, { headers: CACHE_HEADERS });
  } catch (err) {
    console.error('[DiwaliOfferAPI] GET error:', err);
    return NextResponse.json(DEFAULT_SETTINGS, { headers: CACHE_HEADERS });
  }
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));

    const updatedConfig = {
      ...DEFAULT_SETTINGS,
      ...body,
    };

    const isVisible = typeof body.isVisible === 'boolean' ? body.isVisible : true;
    await putItem('settings', {
      key: 'diwali_offer',
      is_visible: isVisible,
      value: updatedConfig,
      updated_at: new Date().toISOString(),
    });

    memoryCache = { data: null, ts: 0 };

    return NextResponse.json({
      success: true,
      settings: {
        ...updatedConfig,
        isVisible: data.is_visible
      }
    });
  } catch (err) {
    console.error('[DiwaliOfferAPI] POST error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

