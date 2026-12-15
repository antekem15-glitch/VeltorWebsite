export type JurisdictionId = 'dach' | 'uk' | 'ie';
export type VariantId = 'A' | 'B';

export interface OfferVariantCopy {
  offerId: string;
  variantId: VariantId;
  authoritySubline: string;
  heroTitle: string;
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
      authoritySubline: 'B2B Web-Infrastruktur & KI-Lead-Funnels | DACH, UK & Irland',
      heroTitle: 'Qualifizierte B2B-Anfragen in unter 60 Sekunden erfassen, vorprüfen und direkt buchen lassen.',
      heroSubtitle:
        'VELTOR baut schlüsselfertige Websites (< 1,5 s Mobile-LCP), isolierte Google- & Meta-Ads-Landingpages und ausfallsichere KI-Lead-Pipelines für DACH, UK und Irland. Einmal-Setup ab €4.900 mit 100 % Code-Eigentum und ohne Agentur-Abo.',
      primaryCta: 'Kostenlosen System-Audit starten',
      primaryCtaBridge: 'Ersteinschätzung in 4 Klicks (ca. 45 Sek.) · Sofort-Empfehlung ohne E-Mail im Estimator',
      secondaryCta: 'Pakete & Preise ansehen',
      damagingAdmission:
        'Einsatzbereich: Entwickelt für etablierte Betriebe mit aktivem Such-, Ads- oder Outreach-Traffic und klarem Auftragswert. Für reine Baukasten-Visitenkarten ohne Lead-Prozess ist VELTOR überdimensioniert.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'High-Speed Landingpages & KI-Vorqualifizierung | DACH',
      heroTitle: 'Ihre Website lädt in unter 1,5 Sekunden. Jede Anfrage wird in unter 60 Sekunden vorgeprüft.',
      heroSubtitle:
        'Für mittelständische Betriebe in Österreich, Deutschland und der Schweiz, die bezahlten Such- und Ad-Traffic an langsame Seiten oder volle Postfächer verlieren. Schlüsselfertiges Einmal-Setup ab €4.900 ohne monatlichen Retainer.',
      primaryCta: 'System-Audit & Termin anfragen',
      primaryCtaBridge: '4 Klicks zur passenden Paket-Empfehlung · Persönliche Rückmeldung innerhalb von 1 Werktag',
      secondaryCta: 'Pakete & Preise ansehen',
      damagingAdmission:
        'Einsatzbereich: Gedacht für Unternehmen mit bestehendem Angebot und definiertem Vertriebsprozess. Für frühe Ideenphasen ohne Anfragevolumen lohnt sich das Einmal-Setup noch nicht.',
    },
  },
  uk: {
    A: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'A',
      authoritySubline: 'B2B Web Infrastructure & AI Lead Funnels | England & Wales',
      heroTitle: 'Capture, pre-qualify, and route UK B2B inquiries to your calendar in under 60 seconds.',
      heroSubtitle:
        'VELTOR builds turnkey sub-1.5 s websites, isolated Google and Meta Ads landing pages, and fail-safe AI lead pipelines aligned with UK GDPR and PECR. Fixed one-time build from £4,500 with 100% code ownership and zero monthly retainer.',
      primaryCta: 'Start Free System Audit',
      primaryCtaBridge: '4 quick clicks (~45 sec) · Instant architecture recommendation before email',
      secondaryCta: 'See Packages & Pricing',
      damagingAdmission:
        'Scope fit: built for established UK firms with active search, paid ads, or outreach traffic and defined deal values. If you only need a basic template brochure site, VELTOR is more infrastructure than you need.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'Sub-1.5 s Paid Landing Pages & AI Triage | UK',
      heroTitle: 'Sub-1.5 s UK websites with automated lead triage in under 60 seconds.',
      heroSubtitle:
        'Built for established UK service and B2B firms losing paid search and ad inquiries to slow pages or delayed manual follow-up. Turnkey one-time build from £4,500 aligned with UK GDPR and PECR.',
      primaryCta: 'Request Audit & Discovery Call',
      primaryCtaBridge: '4 clicks for scope and tier fit · Direct reply from Ante Katic within 1 working day',
      secondaryCta: 'See Packages & Pricing',
      damagingAdmission:
        'Scope fit: engineered for established UK businesses with active acquisition channels and internal capacity to close qualified calls.',
    },
  },
  ie: {
    A: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'A',
      authoritySubline: 'B2B Web Infrastructure & AI Lead Funnels | Republic of Ireland',
      heroTitle: 'Capture, pre-qualify, and route Irish B2B inquiries to your calendar in under 60 seconds.',
      heroSubtitle:
        'VELTOR builds turnkey sub-1.5 s websites, isolated Google and Meta Ads landing pages, and fail-safe AI lead pipelines aligned with EU GDPR and Irish ePrivacy rules. Fixed one-time build from €4,900 with 100% code ownership and zero monthly retainer.',
      primaryCta: 'Start Free System Audit',
      primaryCtaBridge: '4 quick clicks (~45 sec) · Instant architecture recommendation before email',
      secondaryCta: 'See Packages & Pricing',
      damagingAdmission:
        'Scope fit: built for established Irish firms with active search, paid ads, or outreach traffic and defined deal values. If you only need a basic template brochure site, VELTOR is more infrastructure than you need.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'Sub-1.5 s Campaign Funnels & AI Triage | Ireland',
      heroTitle: 'Sub-1.5 s Irish websites with automated lead triage in under 60 seconds.',
      heroSubtitle:
        'Built for established Irish service and B2B firms losing paid search and ad inquiries to slow pages or delayed inbox handling. Turnkey one-time build from €4,900 aligned with EU GDPR and S.I. No. 336/2011.',
      primaryCta: 'Request Audit & Discovery Call',
      primaryCtaBridge: '4 clicks for scope and tier fit · Direct reply from Ante Katic within 1 working day',
      secondaryCta: 'See Packages & Pricing',
      damagingAdmission:
        'Scope fit: engineered for established Irish businesses with active acquisition channels and internal capacity to close qualified calls.',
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
