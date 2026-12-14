import { NextRequest, NextResponse } from 'next/server';
import { scanItems } from '@/lib/aws/dynamo';

export const dynamic = 'force-dynamic';

function toIstDate(iso: string) {
  return new Date(new Date(iso).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
}

export async function GET(req: NextRequest) {
  try {
    const range = req.nextUrl.searchParams.get('range') || '7d';
    const days = range === 'today' ? 1 : range === '30d' ? 30 : 7;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

    const [events, bookings] = await Promise.all([
      scanItems('analytics_events', {}),
      scanItems('bookings', {}),
    ]);

    const rollups = (events || []).filter(
      (e: any) => String(e.pk || '').startsWith('rollup#') && new Date(e.bucket_hour || e.updated_at || 0).getTime() >= cutoff
    );

    const leads = (bookings || []).filter(
      (b: any) => new Date(b.created_at || 0).getTime() >= cutoff
    );

    // 1. Hourly Traffic & Lead Pulse (00..23 IST)
    const hourly = Array.from({ length: 24 }, (_, h) => ({
      hour: `${String(h).padStart(2, '0')}:00`,
      humans: 0,
      crawlers: 0,
      leads: 0,
    }));

    const crawlerMap: Record<string, { name: string; hits: number; cities: Record<string, number> }> = {};
    const cityMap: Record<string, { city: string; humans: number; crawlers: number; leads: number }> = {};
    const campaignMap: Record<string, { source: string; campaign: string; humans: number; leads: number }> = {};

    for (const r of rollups) {
      const hits = Number(r.hit_count || 1);
      const h = toIstDate(r.bucket_hour || r.updated_at).getHours();
      const city = r.city_slug || 'india';
      if (!cityMap[city]) cityMap[city] = { city, humans: 0, crawlers: 0, leads: 0 };

      if (r.visitor_type === 'crawler') {
        hourly[h].crawlers += hits;
        cityMap[city].crawlers += hits;
        const cname = r.crawler_name || 'OtherBot';
        if (!crawlerMap[cname]) crawlerMap[cname] = { name: cname, hits: 0, cities: {} };
        crawlerMap[cname].hits += hits;
        crawlerMap[cname].cities[city] = (crawlerMap[cname].cities[city] || 0) + hits;
      } else {
        hourly[h].humans += hits;
        cityMap[city].humans += hits;
        const src = r.utm_source || 'direct';
        const cmp = r.utm_campaign || 'none';
        const key = `${src}::${cmp}`;
        if (!campaignMap[key]) campaignMap[key] = { source: src, campaign: cmp, humans: 0, leads: 0 };
        campaignMap[key].humans += hits;
      }
    }

    for (const b of leads) {
      const h = toIstDate(b.created_at).getHours();
      hourly[h].leads += 1;
      const city = String(b.city_slug || b.venue || 'india').toLowerCase();
      if (!cityMap[city]) cityMap[city] = { city, humans: 0, crawlers: 0, leads: 0 };
      cityMap[city].leads += 1;

      const src = b.utm_source || 'direct';
      const cmp = b.utm_campaign || b.campaign_id || 'none';
      const key = `${src}::${cmp}`;
      if (!campaignMap[key]) campaignMap[key] = { source: src, campaign: cmp, humans: 0, leads: 0 };
      campaignMap[key].leads += 1;
    }

    const totalCrawlerHits = Object.values(crawlerMap).reduce((s, c) => s + c.hits, 0) || 1;
    const crawlers = Object.values(crawlerMap)
      .sort((a, b) => b.hits - a.hits)
      .map((c) => ({
        name: c.name,
        hits: c.hits,
        share: Number(((c.hits / totalCrawlerHits) * 100).toFixed(1)),
        topCity: Object.entries(c.cities).sort((a, b) => b[1] - a[1])[0]?.[0] || 'india',
      }));

    const cities = Object.values(cityMap)
      .map((c) => ({
        ...c,
        conversionRate: c.humans > 0 ? Number(((c.leads / c.humans) * 100).toFixed(2)) : 0,
      }))
      .sort((a, b) => b.leads - a.leads || b.humans - a.humans)
      .slice(0, 50);

    const campaigns = Object.values(campaignMap)
      .map((c) => ({
        ...c,
        conversionRate: c.humans > 0 ? Number(((c.leads / c.humans) * 100).toFixed(2)) : 0,
      }))
      .sort((a, b) => b.leads - a.leads || b.humans - a.humans);

    return NextResponse.json({ hourly, crawlers, cities, campaigns });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Summary failed' }, { status: 500 });
  }
}
