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
const CONSENT_STORAGE_KEY = 'veltor_consent_v2';

let inMemoryAttribution: AttributionPayload | null = null;

function readConsentFlags(): { analytics: boolean; marketing: boolean } {
  if (typeof window === 'undefined') return { analytics: false, marketing: false };
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return { analytics: false, marketing: false };
    const parsed = JSON.parse(raw) as { analytics?: unknown; marketing?: unknown };
    return {
      analytics: parsed.analytics === true,
      marketing: parsed.marketing === true,
    };
  } catch {
    return { analytics: false, marketing: false };
  }
}

function stripAdClickIds(payload: AttributionPayload): AttributionPayload {
  return {
    ...payload,
    gclid: '',
    fbclid: '',
    li_fat_id: '',
    msclkid: '',
  };
}

function classifyChannel(data: Omit<AttributionPayload, 'channel'>): TrafficChannel {
  const medium = data.utm_medium.toLowerCase();
  const source = data.utm_source.toLowerCase();
  const ref = data.referrer.toLowerCase();

  if (
    data.fbclid ||
    medium.includes('paid_social') ||
    medium.includes('display') ||
    source.includes('meta') ||
    source.includes('facebook')
  ) {
    return 'cold-paid';
  }
  if (
    data.gclid ||
    data.msclkid ||
    medium.includes('cpc') ||
    medium.includes('search') ||
    ref.includes('google.') ||
    ref.includes('bing.')
  ) {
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

function createEmptyAttribution(landingMode: LandingMode): AttributionPayload {
  return {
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
}

export function syncAttributionStorage(consent: { analytics: boolean; marketing: boolean }): void {
  if (typeof window === 'undefined') return;
  try {
    if (!consent.analytics && !consent.marketing) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      if (inMemoryAttribution) {
        inMemoryAttribution = stripAdClickIds(inMemoryAttribution);
      }
      return;
    }

    if (inMemoryAttribution) {
      const toPersist = consent.marketing
        ? inMemoryAttribution
        : stripAdClickIds(inMemoryAttribution);
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    }
  } catch {
    // Ignore storage failure
  }
}

export function captureAttribution(landingMode: LandingMode = 'CORPORATE_SITE'): AttributionPayload {
  const empty = createEmptyAttribution(landingMode);
  if (typeof window === 'undefined') return empty;

  try {
    const consent = readConsentFlags();
    const canPersistStorage = consent.analytics || consent.marketing;
    const existingRaw = canPersistStorage ? window.sessionStorage.getItem(STORAGE_KEY) : null;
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
      const normalized = consent.marketing ? parsed : stripAdClickIds(parsed);
      const updated =
        normalized.landing_mode !== landingMode
          ? { ...normalized, landing_mode: landingMode }
          : normalized;
      inMemoryAttribution = updated;
      if (canPersistStorage) {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
      return updated;
    }

    const base = {
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      utm_content: params.get('utm_content') || '',
      utm_term: params.get('utm_term') || '',
      audit_slug: params.get('audit_slug') || pathAuditSlug || '',
      gclid: consent.marketing ? params.get('gclid') || '' : '',
      fbclid: consent.marketing ? params.get('fbclid') || '' : '',
      li_fat_id: consent.marketing ? params.get('li_fat_id') || '' : '',
      msclkid: consent.marketing ? params.get('msclkid') || '' : '',
      referrer: document.referrer || '',
      landing_path: pathname,
      landing_mode: landingMode,
    };

    const payload: AttributionPayload = {
      ...base,
      channel: classifyChannel(base),
    };

    inMemoryAttribution = payload;

    // Terminal-storage write strictly gated behind explicit opt-in consent
    if (canPersistStorage) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
    return payload;
  } catch {
    return empty;
  }
}

export function getAttribution(): AttributionPayload {
  if (typeof window === 'undefined') return captureAttribution();
  const consent = readConsentFlags();
  if (inMemoryAttribution) {
    return consent.marketing ? inMemoryAttribution : stripAdClickIds(inMemoryAttribution);
  }
  if (consent.analytics || consent.marketing) {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AttributionPayload;
        return consent.marketing ? parsed : stripAdClickIds(parsed);
      }
    } catch {
      // Fallback
    }
  }
  return captureAttribution();
}
