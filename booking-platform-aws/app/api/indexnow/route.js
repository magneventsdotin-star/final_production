import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const urls = Array.isArray(body?.urls) ? body.urls.slice(0, 100) : [];
    const key = process.env.INDEXNOW_KEY || '';

    if (!urls.length) {
      return NextResponse.json({ ok: false, error: 'urls array required' }, { status: 400 });
    }
    if (!key) {
      return NextResponse.json({ ok: true, skipped: true, reason: 'INDEXNOW_KEY not set', count: urls.length });
    }

    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: 'www.magnevents.in',
        key,
        keyLocation: `https://www.magnevents.in/${key}.txt`,
        urlList: urls,
      }),
    });

    return NextResponse.json({ ok: res.ok, status: res.status, count: urls.length });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err?.message || 'IndexNow failed' }, { status: 500 });
  }
}
