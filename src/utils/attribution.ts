export type TrafficChannel = 'cold-paid' | 'warm-outreach' | 'high-intent-search' | 'direct';

export interface AttributionPayload {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
  fbclid: string;
  li_fat_id: string;
  msclkid: string;
  referrer: string;
  landing_path: string;
  channel: TrafficChannel;
}

const STORAGE_KEY = 'veltor_attribution_v1';

function classifyChannel(data: Omit<AttributionPayload, 'channel'>): TrafficChannel {
  const medium = data.utm_medium.toLowerCase();
  const source = data.utm_source.toLowerCase();

  if (data.fbclid || medium.includes('paid_social') || medium.includes('display') || source.includes('meta') || source.includes('facebook') || source.includes('instagram')) {
    return 'cold-paid';
  }
  if (data.li_fat_id || medium.includes('outreach') || medium.includes('email') || medium.includes('qr') || source.includes('linkedin') || source.includes('cold_email')) {
    return 'warm-outreach';
  }
  if (data.gclid || data.msclkid || medium.includes('cpc') || medium.includes('search') || source.includes('google') || source.includes('bing')) {
    return 'high-intent-search';
  }
  return 'direct';
}

export function captureAttribution(): AttributionPayload {
  const emptyBase: Omit<AttributionPayload, 'channel'> = {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
    gclid: '',
    fbclid: '',
    li_fat_id: '',
    msclkid: '',
    referrer: '',
    landing_path: '/',
  };

  if (typeof window === 'undefined') {
    return { ...emptyBase, channel: 'direct' };
  }

  let existing: Partial<AttributionPayload> = {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      existing = JSON.parse(raw) as Partial<AttributionPayload>;
    }
  } catch {
    // Ignore storage restriction cleanly
  }

  const params = new URLSearchParams(window.location.search);
  const mergedBase: Omit<AttributionPayload, 'channel'> = {
    utm_source: params.get('utm_source') || existing.utm_source || '',
    utm_medium: params.get('utm_medium') || existing.utm_medium || '',
    utm_campaign: params.get('utm_campaign') || existing.utm_campaign || '',
    utm_content: params.get('utm_content') || existing.utm_content || '',
    utm_term: params.get('utm_term') || existing.utm_term || '',
    gclid: params.get('gclid') || existing.gclid || '',
    fbclid: params.get('fbclid') || existing.fbclid || '',
    li_fat_id: params.get('li_fat_id') || existing.li_fat_id || '',
    msclkid: params.get('msclkid') || existing.msclkid || '',
    referrer: existing.referrer || document.referrer || '',
    landing_path: existing.landing_path || window.location.pathname || '/',
  };

  const payload: AttributionPayload = {
    ...mergedBase,
    channel: classifyChannel(mergedBase),
  };

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore private browsing quota failures
  }

  return payload;
}

export function getStoredAttribution(): AttributionPayload {
  return captureAttribution();
}
