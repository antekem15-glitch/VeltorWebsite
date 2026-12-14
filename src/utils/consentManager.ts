import type { JurisdictionId } from '../config/offerVariants';

export interface ConsentState {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

const CONSENT_EVENT_NAME = 'veltor:open-cookie-banner';
const CLARITY_PROJECT_ID = 'znslqz7dgk';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    __veltorConsentDefaultSet?: boolean;
  }
}

function getStorageKey(jurisdiction: JurisdictionId): string {
  return `veltor_cookie_consent_v2_${jurisdiction}`;
}

function ensureDataLayer(): unknown[] | null {
  if (typeof window === 'undefined') {
    return null;
  }
  window.dataLayer = window.dataLayer || [];
  return window.dataLayer;
}

function gtagCall(...args: unknown[]): void {
  const dataLayer = ensureDataLayer();
  if (!dataLayer) return;
  dataLayer.push(args);
}

/**
 * Sets Google Consent Mode v2 default to 'denied' BEFORE any optional tag loads.
 */
export function initConsentModeDefault(jurisdiction: JurisdictionId): void {
  if (typeof window === 'undefined') return;
  if (!window.__veltorConsentDefaultSet) {
    window.__veltorConsentDefaultSet = true;
    gtagCall('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted',
      wait_for_update: 500,
    });
  }

  const stored = getStoredConsent(jurisdiction);
  if (stored) {
    applyConsentUpdate(stored);
    if (stored.analytics) {
      loadClarityScript();
    }
  }
}

export function getStoredConsent(jurisdiction: JurisdictionId): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(getStorageKey(jurisdiction));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt || '',
    };
  } catch {
    return null;
  }
}

export function applyConsentUpdate(state: ConsentState): void {
  if (typeof window === 'undefined') return;
  const analyticsVal = state.analytics ? 'granted' : 'denied';
  const marketingVal = state.marketing ? 'granted' : 'denied';
  gtagCall('consent', 'update', {
    analytics_storage: analyticsVal,
    ad_storage: marketingVal,
    ad_user_data: marketingVal,
    ad_personalization: marketingVal,
    functionality_storage: 'granted',
    security_storage: 'granted',
  });
}

export function loadClarityScript(): void {
  if (typeof window === 'undefined' || window.clarity) return;
  const clarityFn = ((...args: unknown[]) => {
    clarityFn.q = clarityFn.q || [];
    clarityFn.q.push(args);
  }) as ((...args: unknown[]) => void) & { q?: unknown[] };
  window.clarity = clarityFn;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
  document.head.appendChild(script);
}

export function saveConsent(
  jurisdiction: JurisdictionId,
  prefs: { analytics: boolean; marketing: boolean }
): ConsentState {
  const next: ConsentState = {
    necessary: true,
    analytics: prefs.analytics,
    marketing: prefs.marketing,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(getStorageKey(jurisdiction), JSON.stringify(next));
    } catch {
      // Ignore private mode quota restrictions
    }
    applyConsentUpdate(next);
    if (next.analytics) {
      loadClarityScript();
    }
  }

  return next;
}

export function clearConsentAndReopen(jurisdiction: JurisdictionId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getStorageKey(jurisdiction));
  } catch {
    // Ignore storage failure
  }
  applyConsentUpdate({
    necessary: true,
    analytics: false,
    marketing: false,
    updatedAt: new Date().toISOString(),
  });
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT_NAME));
}

export function subscribeToOpenCookieBanner(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(CONSENT_EVENT_NAME, handler);
  return () => window.removeEventListener(CONSENT_EVENT_NAME, handler);
}

export function pushFunnelEvent(
  jurisdiction: JurisdictionId,
  eventName: string,
  payload: Record<string, unknown> = {}
): boolean {
  if (typeof window === 'undefined') return false;
  const consent = getStoredConsent(jurisdiction);
  if (!consent || !consent.analytics) return false;
  const dataLayer = ensureDataLayer();
  if (!dataLayer) return false;

  dataLayer.push({
    event: eventName,
    jurisdiction,
    event_id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    ...payload,
  });
  return true;
}
