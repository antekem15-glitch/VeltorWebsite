// Adblocker-safe module name (never analytics.js, tracking.js, or pixel.js)
// Google Consent Mode v2 (strictly denied by default) + Server-Side HttpOnly Cookie Sync (/api/consent-state)

import { clampJurisdiction, clearAbVariantCookie, type JurisdictionId } from '../config/offerVariants';
import { syncAttributionStorage } from './attribution';

export interface ConsentState {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
  jurisdiction: JurisdictionId;
}

export type FunnelEventName =
  | 'funnel_step_complete'
  | 'form_validation_error'
  | 'generate_lead'
  | 'funnel_field_focus'
  | 'funnel_field_complete'
  | 'funnel_submit_attempt';

const CONSENT_STORAGE_KEY = 'veltor_consent_v2';
const CLARITY_PROJECT_ID = 'znslqz7dgk';

// Sharp-edges defense in depth: never permit PII keys inside window.dataLayer events
const FORBIDDEN_DATALAYER_KEYS = new Set([
  'email',
  'workemail',
  'work_email',
  'phone',
  'telephone',
  'fullname',
  'full_name',
  'name',
  'company',
  'domainurl',
  'domain_url',
  'address',
]);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

let consentDefaultInitialized = false;
let clarityLoaded = false;

export function initConsentModeDefault(): void {
  if (typeof window === 'undefined' || consentDefaultInitialized) return;
  consentDefaultInitialized = true;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500,
  });
  window.gtag('set', 'ads_data_redaction', true);
  window.gtag('set', 'url_passthrough', false);
}

export function getSavedConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (typeof parsed.analytics !== 'boolean' || typeof parsed.marketing !== 'boolean') {
      return null;
    }
    return {
      essential: true,
      analytics: parsed.analytics,
      marketing: parsed.marketing,
      timestamp: typeof parsed.timestamp === 'string' ? parsed.timestamp : new Date().toISOString(),
      jurisdiction:
        parsed.jurisdiction === 'ie' ||
        parsed.jurisdiction === 'us' ||
        parsed.jurisdiction === 'dach'
          ? clampJurisdiction(parsed.jurisdiction)
          : 'dach',
    };
  } catch {
    return null;
  }
}

function expireCookieAcrossDomains(name: string): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const host = window.location.hostname;
  const parts = host.split('.').filter(Boolean);
  const domains: Array<string | null> = [null, host];
  if (parts.length >= 2) {
    domains.push(`.${parts.slice(-2).join('.')}`);
    domains.push(parts.slice(-2).join('.'));
  }
  for (const domain of domains) {
    const domainAttr = domain ? `; domain=${domain}` : '';
    document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${domainAttr}`;
    if (window.location.protocol === 'https:') {
      document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure${domainAttr}`;
    }
  }
}

function clearClarityClientArtifacts(): void {
  if (typeof window === 'undefined') return;

  expireCookieAcrossDomains('_clck');
  expireCookieAcrossDomains('_clsk');

  try {
    for (const key of Object.keys(window.sessionStorage)) {
      if (key === '_cltk' || key.startsWith('_cl')) {
        window.sessionStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage restriction
  }

  try {
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith('_cl')) {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage restriction
  }

  if (typeof document !== 'undefined') {
    document.getElementById('veltor-clarity-tag')?.remove();
    document.querySelectorAll('script[src*="clarity.ms"]').forEach((el) => el.remove());
  }
}

function loadClarityAfterConsent(marketing: boolean): void {
  if (typeof window === 'undefined') return;
  const clarityConsentV2 = {
    ad_Storage: marketing ? 'granted' : 'denied',
    analytics_Storage: 'granted',
  };

  if (clarityLoaded || document.getElementById('veltor-clarity-tag')) {
    clarityLoaded = true;
    window.clarity?.('consentv2', clarityConsentV2);
    window.clarity?.('consent', true);
    return;
  }
  clarityLoaded = true;
  const w = window as unknown as Record<string, unknown>;
  w.clarity =
    w.clarity ||
    function (...args: unknown[]) {
      const fn = w.clarity as { q?: unknown[] };
      (fn.q = fn.q || []).push(args);
    };
  const script = document.createElement('script');
  script.id = 'veltor-clarity-tag';
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
  document.head.appendChild(script);
  window.clarity?.('consentv2', clarityConsentV2);
  window.clarity?.('consent', true);
}

/**
 * Stops Clarity, deletes first-party cookies (_clck, _clsk) and sessionStorage (_cltk),
 * and returns true if the Clarity runtime was already loaded in this document
 * (requiring a clean reload to prevent cookieless /collect beacons).
 */
function revokeClarityIfLoaded(): boolean {
  if (typeof window === 'undefined') return false;
  const wasActive =
    clarityLoaded ||
    typeof window.clarity === 'function' ||
    Boolean(document.getElementById('veltor-clarity-tag')) ||
    Boolean(document.querySelector('script[src*="clarity.ms"]'));

  if (wasActive) {
    try {
      window.clarity?.('consentv2', {
        ad_Storage: 'denied',
        analytics_Storage: 'denied',
      });
      window.clarity?.('consent', false);
      window.clarity?.('stop');
    } catch {
      // Proceed with cleanup even if Clarity script has not finished initializing
    }
  }

  clarityLoaded = false;
  clearClarityClientArtifacts();
  return wasActive;
}

async function syncServerConsentCookie(state: ConsentState): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    await fetch('/api/consent-state', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        analytics: state.analytics,
        marketing: state.marketing,
        jurisdiction: state.jurisdiction,
      }),
    });
  } catch {
    // Non-blocking: server defaults to denied whenever HttpOnly cookie is absent
  }
}

function pushConsentUpdate(choice: { analytics: boolean; marketing: boolean }): void {
  initConsentModeDefault();
  window.gtag?.('consent', 'update', {
    analytics_storage: choice.analytics ? 'granted' : 'denied',
    ad_storage: choice.marketing ? 'granted' : 'denied',
    ad_user_data: choice.marketing ? 'granted' : 'denied',
    ad_personalization: choice.marketing ? 'granted' : 'denied',
  });
  window.gtag?.('set', 'ads_data_redaction', !choice.marketing);
}

export function applyConsentChoice(
  choice: { analytics: boolean; marketing: boolean },
  jurisdiction: JurisdictionId
): ConsentState {
  const state: ConsentState = {
    essential: true,
    analytics: choice.analytics,
    marketing: choice.marketing,
    timestamp: new Date().toISOString(),
    jurisdiction,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage failure
    }

    pushConsentUpdate(choice);

    let needsClarityHardReload = false;
    if (choice.analytics) {
      loadClarityAfterConsent(choice.marketing);
    } else {
      needsClarityHardReload = revokeClarityIfLoaded();
      clearAbVariantCookie();
    }

    syncAttributionStorage(choice);
    void syncServerConsentCookie(state).finally(() => {
      if (needsClarityHardReload) {
        // Re-clear any synchronous Clarity storage writes right before evicting the runtime
        clearClarityClientArtifacts();
        window.location.reload();
      }
    });
  }

  return state;
}

export function hydrateSavedConsent(): ConsentState | null {
  initConsentModeDefault();
  const saved = getSavedConsent();
  if (!saved) return null;

  pushConsentUpdate(saved);

  if (saved.analytics) {
    loadClarityAfterConsent(saved.marketing);
  } else {
    clearClarityClientArtifacts();
    clearAbVariantCookie();
    syncAttributionStorage(saved);
  }
  return saved;
}

export function pushFunnelEvent(
  eventName: FunnelEventName,
  payload: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  const saved = getSavedConsent();
  if (!saved || !saved.analytics) return;

  const safePayload: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (FORBIDDEN_DATALAYER_KEYS.has(key.toLowerCase())) continue;
    safePayload[key] = value;
  }

  let eventId: string;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    eventId = `vl_${crypto.randomUUID()}`;
  } else if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    eventId = `vl_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
  } else {
    eventId = `vl_${Date.now()}`;
  }

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    event_id: eventId,
    ...safePayload,
  });
}
