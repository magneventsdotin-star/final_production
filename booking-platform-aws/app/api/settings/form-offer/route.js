import { NextResponse } from 'next/server';
import { getItem, putItem } from '@/lib/aws/dynamo';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const getCacheHeaders = {
  ...corsHeaders,
  'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
  'CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800'
};

export const dynamic = 'force-dynamic'; // Zero ISR writes; cached 24h via Vercel-CDN-Cache-Control

let memoryCache = { data: null, ts: 0 };
const MEMORY_TTL_MS = 30 * 60 * 1000;

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function GET() {
  const now = Date.now();
  if (memoryCache.data && (now - memoryCache.ts < MEMORY_TTL_MS)) {
    return NextResponse.json(memoryCache.data, { headers: getCacheHeaders });
  }

  const defaultSettings = { 
    isVisible: true,
    textDesktop: "🎉 Exclusive Offer: First-time users get a special discount on their booking!",
    textMobile: "🎉 Special Discount on First Booking!"
  };

  try {
    const item = await getItem('settings', { key: 'form_offer' });
    if (!item) {
      return NextResponse.json(defaultSettings, { headers: getCacheHeaders });
    }

    const payload = {
      isVisible: item.is_visible ?? true,
      textDesktop: item.text_desktop || defaultSettings.textDesktop,
      textMobile: item.text_mobile || defaultSettings.textMobile
    };
    memoryCache = { data: payload, ts: now };

    return NextResponse.json(payload, { headers: getCacheHeaders });
  } catch (err) {
    console.error('Error fetching form offer settings from DynamoDB:', err);
    return NextResponse.json(defaultSettings, { headers: getCacheHeaders });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const current = await getItem('settings', { key: 'form_offer' });

    const payload = {
      key: 'form_offer',
      is_visible: body.hasOwnProperty('isVisible') ? !!body.isVisible : (current?.is_visible ?? true),
      text_desktop: body.hasOwnProperty('textDesktop') ? body.textDesktop : (current?.text_desktop || "🎉 Exclusive Offer: First-time users get a special discount on their booking!"),
      text_mobile: body.hasOwnProperty('textMobile') ? body.textMobile : (current?.text_mobile || "🎉 Special Discount on First Booking!"),
      updated_at: new Date().toISOString(),
    };

    await putItem('settings', payload);
    memoryCache = { data: null, ts: 0 };

    return NextResponse.json({ 
      success: true, 
      isVisible: payload.is_visible,
      textDesktop: payload.text_desktop,
      textMobile: payload.text_mobile
    }, { headers: corsHeaders });
  } catch (e) {
    console.error('Error updating form offer settings in DynamoDB:', e);
    return NextResponse.json({ error: e.message }, { status: 500, headers: corsHeaders });
  }
}
