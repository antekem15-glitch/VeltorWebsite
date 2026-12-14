// Adblocker-safe module name (never analytics.js, tracking.js, or pixel.js)
// Google Consent Mode v2 (client default denied) + Server-Side HttpOnly Cookie Sync (/api/consent-state)

import type { JurisdictionId } from '../config/offerVariants';

export interface ConsentState {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
  jurisdiction: JurisdictionId;
}

const CONSENT_STORAGE_KEY = 'veltor_consent_v2';
const CLARITY_PROJECT_ID = 'znslqz7dgk';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

let clarityLoaded = false;

export function initConsentModeDefault(): void {
  if (typeof window === 'undefined') return;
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
    wait_for_update: 500,
  });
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
        parsed.jurisdiction === 'uk' || parsed.jurisdiction === 'ie' || parsed.jurisdiction === 'dach'
          ? parsed.jurisdiction
          : 'dach',
    };
  } catch {
    return null;
  }
}

function loadClarityAfterConsent(): void {
  if (typeof window === 'undefined' || clarityLoaded) return;
  if (document.getElementById('veltor-clarity-tag')) {
    clarityLoaded = true;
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

    initConsentModeDefault();
    window.gtag?.('consent', 'update', {
      analytics_storage: choice.analytics ? 'granted' : 'denied',
      ad_storage: choice.marketing ? 'granted' : 'denied',
      ad_user_data: choice.marketing ? 'granted' : 'denied',
      ad_personalization: choice.marketing ? 'granted' : 'denied',
    });

    if (choice.analytics) {
      loadClarityAfterConsent();
    }

    void syncServerConsentCookie(state);
  }

  return state;
}

export function hydrateSavedConsent(): ConsentState | null {
  initConsentModeDefault();
  const saved = getSavedConsent();
  if (!saved) return null;

  window.gtag?.('consent', 'update', {
    analytics_storage: saved.analytics ? 'granted' : 'denied',
    ad_storage: saved.marketing ? 'granted' : 'denied',
    ad_user_data: saved.marketing ? 'granted' : 'denied',
    ad_personalization: saved.marketing ? 'granted' : 'denied',
  });

  if (saved.analytics) {
    loadClarityAfterConsent();
  }
  return saved;
}

export function pushFunnelEvent(
  eventName: string,
  payload: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  const saved = getSavedConsent();
  if (!saved || !saved.analytics) return;

  const eventId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `vl_${crypto.randomUUID()}`
      : `vl_${Date.now()}`;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    event_id: eventId,
    ...payload,
  });
}
