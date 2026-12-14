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
      authoritySubline: 'B2B Web-Infrastruktur & KI-Lead-Automation | DACH, UK & Irland',
      heroTitle: 'High-Speed Websites, Landingpages und KI-Lead-Automation aus einer Hand.',
      heroSubtitle:
        'Für mittelständische Unternehmen in Österreich, Deutschland und der Schweiz, deren Anfragen heute an langsamen Seiten, unstrukturierten Formularen oder verspäteter Rückmeldung scheitern.',
      primaryCta: 'System-Audit anfordern',
      primaryCtaBridge: 'Kostenlose Ersteinschätzung in 4 Schritten · Ergebnis sofort im Estimator',
      secondaryCta: 'Architektur-Prüfung ansehen',
      damagingAdmission:
        'Klare Abgrenzung: Wir bauen keine Baukasten-Seiten und keine Retainer-Agentur-Pakete ohne Lieferziel. Jedes Projekt startet als klar abgegrenztes Einmal-Setup mit prüfbaren Technik- und Compliance-Standards.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'High-Speed Landingpages & automatisierte KI-Vorqualifizierung | DACH',
      heroTitle: 'Vom ersten Klick bis zum qualifizierten Erstgespräch in unter 60 Sekunden.',
      heroSubtitle:
        'Schlüsselfertige Corporate-Websites, direkt verlinkbare Ad-Landingpages und ausfallsichere KI-Lead-Pipelines für B2B- und Dienstleistungsunternehmen in DACH.',
      primaryCta: 'Erstgespräch anfragen',
      primaryCtaBridge: 'Direkte Qualifizierung inkl. Budget-Fit-Check · Antwort innerhalb 1 Werktags',
      secondaryCta: 'System-Spezifikationen prüfen',
      damagingAdmission:
        'Klare Abgrenzung: Unsere Systeme richten sich ausschließlich an Unternehmen mit bestehendem Anfrage- oder Werbebudget, nicht an frühe Ideenphasen.',
    },
  },
  uk: {
    A: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'A',
      authoritySubline: 'B2B Web Infrastructure & AI Lead Automation | England & Wales',
      heroTitle: 'High-speed corporate websites, campaign funnels and AI lead automation.',
      heroSubtitle:
        'Built for established UK service and B2B firms losing qualified search and paid inquiries to slow pages, unvalidated forms, or delayed manual follow-up.',
      primaryCta: 'Request System Audit',
      primaryCtaBridge: '4-step architecture check · Instant system recommendation before email',
      secondaryCta: 'Inspect Architecture Proof',
      damagingAdmission:
        'Straight boundary: we do not sell template sites or open-ended retainers without technical deliverables. Every engagement begins as a scoped one-time infrastructure build.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'High-Speed Paid Landing Pages & Automated AI Qualification | UK',
      heroTitle: 'Capture, qualify and route high-ticket UK leads in under 60 seconds.',
      heroSubtitle:
        'Turnkey corporate websites, isolated Meta and Google Ads landing pages, and fail-safe AI qualification pipelines engineered for UK GDPR and PECR compliance.',
      primaryCta: 'Request Discovery Call',
      primaryCtaBridge: 'Includes architecture recommendation and budget-fit check · Response within 1 working day',
      secondaryCta: 'Review Technical Specs',
      damagingAdmission:
        'Straight boundary: engineered for established UK businesses with active search or paid acquisition, not early-stage side projects.',
    },
  },
  ie: {
    A: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'A',
      authoritySubline: 'B2B Web Infrastructure & AI Lead Automation | Republic of Ireland',
      heroTitle: 'High-speed corporate websites, campaign funnels and AI lead automation.',
      heroSubtitle:
        'Built for established Irish B2B and specialist service firms losing qualified search and paid inquiries to slow pages, clunky contact flows, or delayed inbox handling.',
      primaryCta: 'Request System Audit',
      primaryCtaBridge: '4-step architecture check · Instant system recommendation before email',
      secondaryCta: 'Inspect Architecture Proof',
      damagingAdmission:
        'Straight boundary: we do not ship generic templates or open-ended retainers without technical deliverables. Every project starts as a scoped one-time build.',
    },
    B: {
      offerId: 'veltor_high_ticket_setup',
      variantId: 'B',
      authoritySubline: 'High-Speed Campaign Funnels & Automated AI Qualification | Ireland',
      heroTitle: 'Capture, qualify and route Irish B2B leads in under 60 seconds.',
      heroSubtitle:
        'Turnkey corporate websites, directly linkable Meta and Google Ads funnels, and fail-safe AI qualification pipelines compliant with EU GDPR and Irish ePrivacy rules.',
      primaryCta: 'Request Discovery Call',
      primaryCtaBridge: 'Includes architecture recommendation and budget-fit check · Response within 1 working day',
      secondaryCta: 'Review Technical Specs',
      damagingAdmission:
        'Straight boundary: built for Irish firms with active acquisition channels and defined deal values, not speculative brochure sites.',
    },
  },
};

const AB_COOKIE_NAME = 'veltor_ab_variant';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const [k, v] = part.trim().split('=');
    if (k === name && v) return decodeURIComponent(v);
  }
  return null;
}

/**
 * Speed-Index rule: initial load without query override or cookie always renders Variant A
 * to match the static First-Fold HTML shell in index.html with zero text flash.
 */
export function resolveActiveVariant(): VariantId {
  if (typeof window === 'undefined') return 'A';
  const params = new URLSearchParams(window.location.search);
  const queryV = params.get('v')?.toUpperCase();
  if (queryV === 'A' || queryV === 'B') {
    const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${AB_COOKIE_NAME}=${queryV}; path=/; max-age=2592000; SameSite=Lax${secureAttr}`;
    return queryV;
  }
  const cookieV = readCookie(AB_COOKIE_NAME)?.toUpperCase();
  if (cookieV === 'B') return 'B';
  return 'A';
}
