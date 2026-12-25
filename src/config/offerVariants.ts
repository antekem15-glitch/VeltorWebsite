export type JurisdictionId = 'dach' | 'ie' | 'us';
export type VariantId = 'A' | 'B';

/** Markets that are live: Austria/Germany (dach), Ireland (ie), and United States (us). */
export const ENABLED_JURISDICTIONS: readonly JurisdictionId[] = ['dach', 'ie', 'us'];

export function isJurisdictionEnabled(id: JurisdictionId): boolean {
  return ENABLED_JURISDICTIONS.includes(id);
}

/** Coerce a requested market to an enabled one. */
export function clampJurisdiction(id: JurisdictionId): JurisdictionId {
  if (isJurisdictionEnabled(id)) return id;
  return ENABLED_JURISDICTIONS[0] ?? 'dach';
}

/** Cycle through live markets only (never selects a disabled one). */
export function nextEnabledJurisdiction(id: JurisdictionId): JurisdictionId {
  const list = ENABLED_JURISDICTIONS;
  const idx = list.indexOf(id);
  return list[(idx + 1) % list.length] ?? list[0] ?? 'dach';
}

export interface OfferVariantCopy {
  offerId: string;
  variantId: VariantId;
  authoritySubline: string;
  heroTitle: string;
  campaignHeroTitle: string;
  heroSubtitle: string;
  primaryCta: string;
  primaryCtaBridge: string;
  secondaryCta: string;
  damagingAdmission: string;
}

export const OFFER_VARIANTS: Record<JurisdictionId, Record<VariantId, OfferVariantCopy>> = {
  dach: {
    A: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'A',
      authoritySubline: 'Schnelle B2B-Websites & Anfrage-Prüfung | AT/DE, US & IE',
      heroTitle: 'Passende B2B-Anfragen in unter 60 Sekunden vorprüfen.',
      campaignHeroTitle: 'Kostenloser Website-Check für schnellere B2B-Anfragen.',
      heroSubtitle:
        'Direkt in Ihren Kalender statt im Postfach: VELTOR baut schnelle Websites (unter 1,5 s am Handy), eigene Google- und Meta-Ads-Seiten und eine automatische Anfrage-Prüfung für Betriebe in Österreich, Deutschland, den USA und Irland. Einmaliger Festpreis ab €4.900 mit vollem Code-Eigentum.',
      primaryCta: 'Kostenlosen Website-Check anfordern',
      primaryCtaBridge: '4 Klicks (ca. 45 Sek.) · Persönliche Einschätzung von Ante Katic innerhalb von 1 Werktag',
      secondaryCta: 'Pakete & Festpreise ansehen',
      damagingAdmission:
        'Wann es passt: Für etablierte Betriebe mit laufenden Anfragen über Google, Meta Ads oder Direktakquise. Wenn Sie nur eine einfache Visitenkarten-Website suchen, ist VELTOR zu groß aufgestellt.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'Schnelle Landingpages & Anfrage-Filter | AT & DE',
      heroTitle: 'Keine bezahlten B2B-Anfragen mehr an langsame Seiten verlieren.',
      campaignHeroTitle: 'Kostenloser Website-Check für schnellere B2B-Anfragen.',
      heroSubtitle:
        'Wenn Ihre Website am Handy 4 Sekunden lädt oder erst morgen jemand antwortet, springen Interessenten ab. Wir ersetzen langsame Seiten und offene Freitext-Formulare durch eine schnelle Website (unter 1,5 s) mit automatischer Vorprüfung in unter 60 Sekunden – als Einmal-Setup ab €4.900 ohne Agentur-Abo.',
      primaryCta: 'Website-Check & 15-Min-Termin sichern',
      primaryCtaBridge: '4 Klicks zum passenden Paket · Direkte Antwort innerhalb von 1 Werktag',
      secondaryCta: 'Pakete & Festpreise ansehen',
      damagingAdmission:
        'Offen gesagt: Entwickelt für Betriebe mit bestehendem Angebot und eigenem Vertrieb. In einer frühen Ideenphase ohne laufende Anfragen rechnet sich das Setup noch nicht.',
    },
  },
  ie: {
    A: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'A',
      authoritySubline: 'Fast B2B Websites & Enquiry Filtering | Republic of Ireland',
      heroTitle: 'Turn website visitors into booked calls in 60 seconds.',
      campaignHeroTitle: 'Free B2B Website Audit for Faster Qualified Enquiries.',
      heroSubtitle:
        'VELTOR builds fast mobile websites (under 1.5 s), dedicated Google and Meta Ads landing pages, and automated enquiry filtering that turns visitors into qualified booked calls for Irish B2B and local service firms. One-time fixed build from €4,900 with full code ownership.',
      primaryCta: 'Get My Free Website Audit',
      primaryCtaBridge: '4 quick clicks (45 sec) · Direct review from Ante Katic within 1 working day',
      secondaryCta: 'See Packages & Prices',
      damagingAdmission:
        'Honest scope fit: built for established Irish firms with active search, paid ads, or outreach enquiries. If you only need a simple brochure website, VELTOR is more than you need.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'Sub-1.5 s Landing Pages & Enquiry Filtering | Ireland',
      heroTitle: 'Stop losing paid enquiries to slow mobile sites.',
      campaignHeroTitle: 'Free B2B Website Audit for Faster Qualified Enquiries.',
      heroSubtitle:
        'We replace slow pages and blank, unstructured contact forms with a sub-1.5 s website that checks scope, Eircode, and timing in under 60 seconds. Fixed one-time build from €4,900 aligned with EU GDPR and Irish ePrivacy rules.',
      primaryCta: 'Request Website Audit & Call',
      primaryCtaBridge: '4 clicks for tier and build window · Reply within 1 working day',
      secondaryCta: 'See Packages & Prices',
      damagingAdmission:
        'Honest scope fit: designed for Irish firms with an established offer and team capacity to handle qualified calls.',
    },
  },
  us: {
    A: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'A',
      authoritySubline: 'Fast B2B Websites & Inquiry Filtering | United States',
      heroTitle: 'Turn website visitors into booked calls in 60 seconds.',
      campaignHeroTitle: 'Free B2B Website Audit for Faster Qualified Inquiries.',
      heroSubtitle:
        'VELTOR builds fast mobile websites (under 1.5 s), dedicated Google and Meta Ads landing pages, and automated inquiry filtering that turns visitors into qualified booked calls for US B2B and local service firms. One-time fixed build from $4,900 with full code ownership.',
      primaryCta: 'Get My Free Website Audit',
      primaryCtaBridge: '4 quick clicks (45 sec) · Direct review from Ante Katic within 1 business day',
      secondaryCta: 'See Packages & Pricing',
      damagingAdmission:
        'Honest scope fit: built for established US firms with active search, paid ads, or outreach inquiries. If you only need a simple brochure website, VELTOR is more than you need.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'Sub-1.5 s Landing Pages & Inquiry Filtering | United States',
      heroTitle: 'Stop losing paid inquiries to slow mobile sites.',
      campaignHeroTitle: 'Free B2B Website Audit for Faster Qualified Inquiries.',
      heroSubtitle:
        'We replace slow pages and blank, unstructured contact forms with a sub-1.5 s website that checks scope, ZIP code, and timing in under 60 seconds. Fixed one-time build from $4,900 aligned with CAN-SPAM & US B2B standards.',
      primaryCta: 'Request Website Audit & Call',
      primaryCtaBridge: '4 clicks for tier and build window · Reply within 1 business day',
      secondaryCta: 'See Packages & Pricing',
      damagingAdmission:
        'Honest scope fit: designed for US firms with an established offer and team capacity to handle qualified calls.',
    },
  },
};

const AB_COOKIE_NAME = 'veltor_ab_variant';
const CONSENT_STORAGE_KEY = 'veltor_consent_v2';

function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: unknown };
    return parsed.analytics === true;
  } catch {
    return false;
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const [k, v] = part.trim().split('=');
    if (k === name && v) return decodeURIComponent(v);
  }
  return null;
}

export function clearAbVariantCookie(): void {
  if (typeof document === 'undefined') return;
  const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${AB_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax${secureAttr}`;
}

/**
 * Speed-Index rule: initial load without query override or cookie always renders Variant A
 * to match the static First-Fold HTML shell in index.html with zero text flash.
 * ePrivacy rule: never persist the non-essential A/B variant cookie prior to explicit analytics opt-in.
 */
export function resolveActiveVariant(): VariantId {
  if (typeof window === 'undefined') return 'A';
  const params = new URLSearchParams(window.location.search);
  const queryV = params.get('v')?.toUpperCase();
  if (queryV === 'A' || queryV === 'B') {
    if (hasAnalyticsConsent()) {
      const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${AB_COOKIE_NAME}=${queryV}; path=/; max-age=2592000; SameSite=Lax${secureAttr}`;
    }
    return queryV;
  }
  if (!hasAnalyticsConsent()) return 'A';
  const cookieV = readCookie(AB_COOKIE_NAME)?.toUpperCase();
  if (cookieV === 'B') return 'B';
  return 'A';
}
