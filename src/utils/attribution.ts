export type TrafficChannel =
  | 'cold-paid'
  | 'warm-outreach'
  | 'high-intent-search'
  | 'direct';

export type LandingMode = 'CORPORATE_SITE' | 'CAMPAIGN_LANDING_PAGE';

export interface AttributionPayload {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  audit_slug: string;
  gclid: string;
  fbclid: string;
  li_fat_id: string;
  msclkid: string;
  referrer: string;
  landing_path: string;
  landing_mode: LandingMode;
  channel: TrafficChannel;
}

const STORAGE_KEY = 'veltor_attribution_v2';

function classifyChannel(data: Omit<AttributionPayload, 'channel'>): TrafficChannel {
  const medium = data.utm_medium.toLowerCase();
  const source = data.utm_source.toLowerCase();
  const ref = data.referrer.toLowerCase();

  if (data.fbclid || medium.includes('paid_social') || medium.includes('display') || source.includes('meta') || source.includes('facebook')) {
    return 'cold-paid';
  }
  if (data.gclid || data.msclkid || medium.includes('cpc') || medium.includes('search') || ref.includes('google.') || ref.includes('bing.')) {
    return 'high-intent-search';
  }
  if (
    data.audit_slug ||
    data.li_fat_id ||
    medium.includes('outreach') ||
    medium.includes('email') ||
    medium.includes('qr') ||
    source.includes('linkedin') ||
    data.landing_path.startsWith('/audit/')
  ) {
    return 'warm-outreach';
  }
  return 'direct';
}

export function captureAttribution(landingMode: LandingMode = 'CORPORATE_SITE'): AttributionPayload {
  const empty: AttributionPayload = {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
    audit_slug: '',
    gclid: '',
    fbclid: '',
    li_fat_id: '',
    msclkid: '',
    referrer: '',
    landing_path: '/',
    landing_mode: landingMode,
    channel: 'direct',
  };

  if (typeof window === 'undefined') return empty;

  try {
    const existingRaw = window.sessionStorage.getItem(STORAGE_KEY);
    const params = new URLSearchParams(window.location.search);
    const pathname = window.location.pathname || '/';
    const pathAuditSlug = pathname.startsWith('/audit/')
      ? pathname.replace(/^\/audit\//, '').replace(/\/+$/, '')
      : '';

    const hasIncomingParams =
      Boolean(pathAuditSlug) ||
      ['utm_source', 'utm_medium', 'utm_campaign', 'audit_slug', 'gclid', 'fbclid', 'li_fat_id', 'msclkid'].some(
        (key) => Boolean(params.get(key))
      );

    if (existingRaw && !hasIncomingParams) {
      const parsed = JSON.parse(existingRaw) as AttributionPayload;
      if (parsed.landing_mode !== landingMode) {
        const updated = { ...parsed, landing_mode: landingMode };
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      }
      return parsed;
    }

    const base = {
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      utm_content: params.get('utm_content') || '',
      utm_term: params.get('utm_term') || '',
      audit_slug: params.get('audit_slug') || pathAuditSlug || '',
      gclid: params.get('gclid') || '',
      fbclid: params.get('fbclid') || '',
      li_fat_id: params.get('li_fat_id') || '',
      msclkid: params.get('msclkid') || '',
      referrer: document.referrer || '',
      landing_path: pathname,
      landing_mode: landingMode,
    };

    const payload: AttributionPayload = {
      ...base,
      channel: classifyChannel(base),
    };

    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return payload;
  } catch {
    return empty;
  }
}

export function getAttribution(): AttributionPayload {
  if (typeof window === 'undefined') return captureAttribution();
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AttributionPayload;
  } catch {
    // Fallback
  }
  return captureAttribution();
}
