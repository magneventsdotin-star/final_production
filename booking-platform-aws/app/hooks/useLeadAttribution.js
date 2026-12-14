'use client';

import { useEffect, useState } from 'react';

function parseCookie(name) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  if (!match) return null;
  try {
    return JSON.parse(decodeURIComponent(match[1]));
  } catch {
    return null;
  }
}

export function useLeadAttribution() {
  const [attribution, setAttribution] = useState({
    utm_source: 'direct',
    utm_medium: '',
    utm_campaign: '',
    utm_term: '',
    gclid: '',
    campaign_id: '',
    adgroup_id: '',
    loc_physical_ms: '',
    city_slug: '',
    landing_page: '',
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = parseCookie('_attr_data') || {};
    const params = new URLSearchParams(window.location.search);

    setAttribution({
      utm_source: params.get('utm_source') || saved.utm_source || 'direct',
      utm_medium: params.get('utm_medium') || saved.utm_medium || '',
      utm_campaign: params.get('utm_campaign') || saved.utm_campaign || '',
      utm_term: params.get('utm_term') || saved.utm_term || '',
      gclid: params.get('gclid') || saved.gclid || '',
      campaign_id: params.get('campaignid') || saved.campaign_id || '',
      adgroup_id: params.get('adgroup') || saved.adgroup_id || '',
      loc_physical_ms: params.get('loc_physical_ms') || params.get('loc') || saved.loc_physical_ms || '',
      city_slug: saved.city_slug || '',
      landing_page: saved.landing_page || window.location.pathname,
    });
  }, []);

  return attribution;
}
