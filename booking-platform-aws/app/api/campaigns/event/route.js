import { NextResponse } from 'next/server';
import { putItem } from '@/lib/aws/dynamo';
import { extractClientIp, extractLocality } from '@/app/utils/visitorExtractor';

export const dynamic = 'force-dynamic';

const BOT_UA_REGEX = /bot|crawler|spider|slurp|headless|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|ahrefs|semrush|mj12|bytespider|petalbot|gptbot|claudebot|applebot|facebookexternalhit|twitterbot|whatsapp|preview|prerender|curl|wget|python/i;

export async function POST(req) {
  try {
    const headerUA = req.headers.get('user-agent') || '';
    if (!headerUA || headerUA.includes('HeadlessChrome') || BOT_UA_REGEX.test(headerUA)) {
      return NextResponse.json({ success: true, skipped: true });
    }

    const data = await req.json().catch(() => ({}));
    const {
      eventName,
      campaignId = null,
      campaignName = null,
      sessionId = null,
      referenceCode = null,
      metadata = {},
      attribution = {}
    } = data;

    if (!eventName) {
      return NextResponse.json({ success: false, error: 'Event name is required' }, { status: 400 });
    }

    const clientIp = extractClientIp(req, data.ip);
    const userAgent = req.headers.get('user-agent') || data.userAgent || '';

    // Device parsing
    let deviceType = 'Desktop';
    if (/Mobi|Android|iPhone/i.test(userAgent)) deviceType = 'Mobile';
    else if (/iPad|Tablet/i.test(userAgent)) deviceType = 'Tablet';

    // Locality resolution
    let city = attribution.city || metadata.city || null;
    let region = attribution.region || metadata.region || null;
    let country = attribution.country || metadata.country || null;

    if (!city && clientIp && clientIp !== '127.0.0.1' && clientIp !== '::1') {
      try {
        const locality = await extractLocality(req, clientIp);
        if (locality) {
          city = locality.city || city;
          region = locality.region || region;
          country = locality.country || country;
        }
      } catch (locErr) {}
    }

    // Accurately verify if this visitor actually came via Paid Ads
    const hasAdClickId = !!(attribution.gclid || attribution.gbraid || attribution.wbraid);
    const isPaidMedium = /^(cpc|ppc|paid|google_ad|paidsearch|ad)$/i.test(attribution.utm_medium || '');
    const isGooglePaidAd = hasAdClickId || (attribution.utm_source?.includes('google') && isPaidMedium);

    const referrer = attribution.referrer || req.headers.get('referer') || '';
    const isOrganicGoogle = !isGooglePaidAd && (referrer.toLowerCase().includes('google.') || attribution.utm_medium === 'organic');

    let resolvedTrafficSource = 'Direct Visit';
    let resolvedChannelType = 'Direct';
    if (isGooglePaidAd) {
      resolvedTrafficSource = 'Google Ads';
      resolvedChannelType = 'Paid Search';
    } else if (isOrganicGoogle) {
      resolvedTrafficSource = 'Google Search (Organic)';
      resolvedChannelType = 'Organic Search';
    } else if (attribution.traffic_source) {
      resolvedTrafficSource = attribution.traffic_source;
      resolvedChannelType = 'Referral';
    }

    const funnelRecord = {
      event_name: eventName,
      campaign_id: campaignId ? String(campaignId) : null,
      campaign_name: campaignName || null,
      session_id: sessionId || null,
      reference_code: referenceCode || null,
      ip_address: clientIp || 'unknown',
      city: city || 'Delhi NCR',
      region: region || null,
      country: country || 'India',
      device_type: deviceType,
      gclid: attribution.gclid || null,
      gbraid: attribution.gbraid || null,
      wbraid: attribution.wbraid || null,
      utm_source: attribution.utm_source || (isGooglePaidAd ? 'google' : (isOrganicGoogle ? 'google' : 'direct')),
      utm_medium: attribution.utm_medium || (isGooglePaidAd ? 'cpc' : (isOrganicGoogle ? 'organic' : 'direct')),
      utm_campaign: isGooglePaidAd ? (attribution.utm_campaign || campaignName || null) : null,
      metadata: {
        ...metadata,
        fullUrl: attribution.landing_page || null,
        referrer: referrer || null,
        isAd: isGooglePaidAd,
        trafficSource: resolvedTrafficSource,
        timestamp: new Date().toISOString()
      }
    };

    try {
      const ts = new Date().toISOString();
      await putItem('analytics_events', {
        pk: `campaign#${campaignId || 'default'}`,
        sk: `${ts}#${Math.random().toString(36).slice(2, 8)}`,
        event_type: eventName,
        ...funnelRecord,
      });
    } catch (fErr) {
      console.warn('[CampaignEvent] DynamoDB write note:', fErr.message);
    }

    return NextResponse.json({
      success: true,
      event: eventName,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[FunnelEventAPI] Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

