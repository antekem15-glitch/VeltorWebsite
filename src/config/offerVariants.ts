export type JurisdictionId = 'dach' | 'uk' | 'ie';
export type VariantId = 'A' | 'B';

export interface OfferVariantCopy {
  offerId: string;
  variantId: VariantId;
  authoritySubline: string;
  h1: string;
  subheadline: string;
  primaryCta: string;
  ctaBridge: string;
  secondaryCta: string;
  damagingAdmission: string;
}

const COOKIE_NAME = 'veltor_ab_variant';

export const OFFER_VARIANTS: Record<JurisdictionId, Record<VariantId, OfferVariantCopy>> = {
  dach: {
    A: {
      offerId: 'veltor_vector_engine_dach',
      variantId: 'A',
      authoritySubline: 'Direktanfrage · Web-Infrastruktur & KI-Automatisierung für DACH',
      h1: 'Websites, Landingpages & KI-Lead-Automatisierung, die in unter 1 Sekunde laden.',
      subheadline:
        'Für Betriebe mit hohem Auftragswert im DACH-Raum (Handwerk, Privatpraxen, Immobilien, B2B): Wir bauen Ihre schlüsselfertige Conversion-Infrastruktur mit automatischer Vorqualifizierung und Echtzeit-Routing, bevor ein Interessent zum Mitbewerber abspringt.',
      primaryCta: 'Kostenfreien System-Check starten',
      ctaBridge: 'Unverbindliche Potenzial-Einschätzung in 3 Klicks · Dauer: 45 Sek.',
      secondaryCta: 'Umsatz-Leak simulieren',
      damagingAdmission:
        'Klartext vorab: Wir bauen keine 900-€-Visitenkarten und keine Baukasten-Seiten. VELTOR lohnt sich erst ab 3.000 € Auftragswert pro Neukunde.',
    },
    B: {
      offerId: 'veltor_vector_engine_dach',
      variantId: 'B',
      authoritySubline: 'Direktanfrage · Sub-1s Funnels & KI-Workflows für DACH',
      h1: 'Keine verlorenen High-Ticket-Anfragen mehr durch langsame Websites und manuelle Rückrufe.',
      subheadline:
        'Wir ersetzen träge Standard-Websites und unstrukturierte Kontaktformulare durch eine Sub-1s-Conversion-Plattform plus automatisiertes KI-Lead-Routing direkt in Ihr CRM, Postfach oder per SMS.',
      primaryCta: '3-Schritte-Architektur prüfen',
      ctaBridge: 'Direkte Ersteinschätzung inkl. Festpreis-Rahmen · Dauer: 45 Sek.',
      secondaryCta: 'Umsatz-Leak simulieren',
      damagingAdmission:
        'Klartext vorab: Wir arbeiten ausschließlich im Festpreis-Projektmodell für B2B-Betriebe und Privatpraxen mit klarem Wachstumsziel.',
    },
  },
  uk: {
    A: {
      offerId: 'veltor_vector_engine_uk',
      variantId: 'A',
      authoritySubline: 'Direct Enquiry · Web Infrastructure & AI Automation for England & Wales',
      h1: 'Websites, Landing Pages & AI Lead Automation Engineered to Load Under 1 Second.',
      subheadline:
        'Built for high-ticket UK operators (trades, private clinics, property, and B2B advisory): we deliver conversion-engineered web infrastructure paired with automated pre-qualification and instant lead routing so serious enquiries never go cold.',
      primaryCta: 'Start Free System Audit',
      ctaBridge: 'No-obligation readiness check in 3 clicks · Takes 45 seconds.',
      secondaryCta: 'Model Revenue Leakage',
      damagingAdmission:
        'Upfront honesty: we do not build cheap template brochure sites. VELTOR is engineered for businesses whose average client value starts at £3,000+.',
    },
    B: {
      offerId: 'veltor_vector_engine_uk',
      variantId: 'B',
      authoritySubline: 'Direct Enquiry · Sub-1s Funnels & AI Workflows for UK Operators',
      h1: 'Stop Losing High-Value UK Enquiries to Slow Pages and Unqualified Contact Forms.',
      subheadline:
        'Replace bloated page-builder sites and manual inbox triage with sub-second web infrastructure, structured qualification funnels, and instant AI-assisted lead routing to your sales desk.',
      primaryCta: 'Check Architecture Fit',
      ctaBridge: 'Fixed-fee scope preview in 3 clicks · Takes 45 seconds.',
      secondaryCta: 'Model Revenue Leakage',
      damagingAdmission:
        'Upfront honesty: we only take fixed-fee builds for high-ticket firms and clinics ready to handle faster inbound lead velocity.',
    },
  },
  ie: {
    A: {
      offerId: 'veltor_vector_engine_ie',
      variantId: 'A',
      authoritySubline: 'Direct Enquiry · Web Infrastructure & AI Automation for Ireland',
      h1: 'Websites, Landing Pages & AI Lead Automation Engineered to Load Under 1 Second.',
      subheadline:
        'Built for high-value Irish businesses (trades, energy retrofits, private clinics, property, and B2B firms): sub-second conversion websites connected directly to automated lead qualification and instant CRM/SMS routing.',
      primaryCta: 'Start Free System Audit',
      ctaBridge: 'No-obligation readiness check in 3 clicks · Takes 45 seconds.',
      secondaryCta: 'Model Revenue Leakage',
      damagingAdmission:
        'Upfront honesty: we do not build low-cost brochure templates. VELTOR is designed for businesses with an average customer value of €3,000+.',
    },
    B: {
      offerId: 'veltor_vector_engine_ie',
      variantId: 'B',
      authoritySubline: 'Direct Enquiry · Sub-1s Funnels & AI Workflows for Ireland',
      h1: 'Stop Losing High-Ticket Irish Enquiries to Slow Websites and Delayed Callbacks.',
      subheadline:
        'Replace slow CMS templates and passive contact forms with sub-second web architecture, structured multi-step qualification, and instant automated lead routing across Ireland.',
      primaryCta: 'Check Architecture Fit',
      ctaBridge: 'Fixed-fee scope preview in 3 clicks · Takes 45 seconds.',
      secondaryCta: 'Model Revenue Leakage',
      damagingAdmission:
        'Upfront honesty: we deliver fixed-fee web and AI automation systems strictly for established high-ticket operators.',
    },
  },
};

export function resolveActiveVariant(): VariantId {
  if (typeof window === 'undefined') {
    return 'A';
  }
  const params = new URLSearchParams(window.location.search);
  const queryVariant = params.get('v')?.toUpperCase();
  if (queryVariant === 'B') {
    document.cookie = `${COOKIE_NAME}=B; path=/; max-age=2592000; SameSite=Lax`;
    return 'B';
  }
  if (queryVariant === 'A') {
    document.cookie = `${COOKIE_NAME}=A; path=/; max-age=2592000; SameSite=Lax`;
    return 'A';
  }
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([AB])`));
  return match && match[1] === 'B' ? 'B' : 'A';
}
