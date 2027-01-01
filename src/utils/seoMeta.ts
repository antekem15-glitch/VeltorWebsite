import type { JurisdictionId } from '../config/offerVariants';
import { OPERATOR } from '../i18n/shared';
import type { LegalPageType } from '../components/LegalPages';

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  lang: string;
}

const ORIGIN = OPERATOR.domain;

const ROUTE_SEO_COPY: Record<
  JurisdictionId,
  {
    lang: string;
    home: { title: string; description: string };
    apply: { title: string; description: string };
    imprint: { title: string; description: string };
    privacy: { title: string; description: string };
    accessibility: { title: string; description: string };
  }
> = {
  dach: {
    lang: 'de-AT',
    home: {
      title: 'VELTOR | B2B-Websites, Landingpages & Anfrage-Automatik',
      description:
        'Schnelle B2B-Websites (unter 1,5 s), Google- & Meta-Ads-Landingpages und automatische Anfrage-Prüfung in unter 60 Sek. ab €4.900.',
    },
    apply: {
      title: 'Kostenloser B2B Website-Check & Paket-Rechner | VELTOR',
      description:
        'Starten Sie den 45-Sekunden Website-Check: Mobile Ladezeit, Ads-Landingpage & Anfrage-Filter prüfen und direkt Festpreis-Empfehlung erhalten.',
    },
    imprint: {
      title: 'Impressum & Anbieterkennzeichnung (AT / DE) | VELTOR',
      description:
        'Gesetzliches Impressum von VELTOR (Ante Katic, Wien): Angaben nach § 5 ECG, § 25 MedienG, § 63 GewO, § 14 UGB und § 5 DDG.',
    },
    privacy: {
      title: 'Datenschutzerklärung AT & DE (EU-DSGVO) | VELTOR',
      description:
        'Datenschutzhinweise von VELTOR nach EU-DSGVO Art. 13 & 14 für AT/DE: Datenkategorien, Rechtsgrundlagen, Cookies, Speicherdauer & Betroffenenrechte.',
    },
    accessibility: {
      title: 'Erklärung zur Barrierefreiheit (WCAG 2.2) | VELTOR',
      description:
        'Barrierefreiheitserklärung von VELTOR gemäß EAA, BaFG, BFSG und WCAG 2.2 AA: umgesetzte Maßnahmen, bekannte Grenzen und Kontakt für Feedback.',
    },
  },
  ie: {
    lang: 'en-IE',
    home: {
      title: 'VELTOR | Fast B2B Websites & Enquiry Filtering (IE)',
      description:
        'Fast mobile B2B websites (under 1.5 s), Google & Meta Ads landing pages, and automated enquiry filtering in under 60 sec from €4,900.',
    },
    apply: {
      title: 'Free B2B Website Audit & Package Matcher | VELTOR',
      description:
        'Complete our 45-second B2B website check for Irish firms: get a fixed-price build recommendation, delivery window, and 15-min review call.',
    },
    imprint: {
      title: 'Legal Notice & Operator Disclosures (EN) | VELTOR',
      description:
        'Statutory legal notice and operator disclosures for VELTOR (Ante Katic, Vienna) serving Irish and US B2B clients under EU and Austrian law.',
    },
    privacy: {
      title: 'Privacy Policy Ireland (EU GDPR & DPA 2018) | VELTOR',
      description:
        'Privacy notice for VELTOR under EU GDPR and the Irish Data Protection Act 2018: data categories, cookies, processors, retention, and DPC rights.',
    },
    accessibility: {
      title: 'Accessibility Statement (WCAG 2.2 AA) | VELTOR',
      description:
        'Accessibility statement for VELTOR under S.I. No. 636/2023 and WCAG 2.2 AA: implemented measures, known limitations, and feedback contact.',
    },
  },
  us: {
    lang: 'en-US',
    home: {
      title: 'VELTOR | Fast B2B Websites & Inquiry Filtering (US)',
      description:
        'Fast mobile B2B websites (under 1.5 s), Google & Meta Ads landing pages, and automated inquiry filtering in under 60 sec from $4,900.',
    },
    apply: {
      title: 'Free US B2B Website Audit & Package Matcher | VELTOR',
      description:
        'Complete our 45-second B2B website check for US firms: get a fixed-price build recommendation, delivery window, and 15-min review call.',
    },
    imprint: {
      title: 'Legal Notice & Business Information (US) | VELTOR',
      description:
        'Operator disclosures, business address, trade registration, and commercial B2B scope for VELTOR (Ante Katic, Vienna) serving US firms.',
    },
    privacy: {
      title: 'Privacy Policy USA (GDPR, CAN-SPAM & B2B) | VELTOR',
      description:
        'Privacy notice for VELTOR covering EU GDPR, US B2B inquiries, CAN-SPAM compliance, CCPA/CPRA assessment, service providers, and your rights.',
    },
    accessibility: {
      title: 'Accessibility Statement (ADA & WCAG 2.2) | VELTOR',
      description:
        'Accessibility statement for VELTOR aligned with WCAG 2.2 AA and ADA best practices: implemented accessibility measures and feedback channels.',
    },
  },
};

/**
 * Resolves the clean, query-free canonical path for every public route.
 * Query variants such as `/?region=dach` or `/apply?region=dach` always
 * consolidate onto their clean canonical path (`/` or `/apply`).
 */
export function resolveCanonicalPath(pathname: string): string {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  if (clean === '/funnel') return '/apply';
  if (clean === '/apply') return '/apply';
  if (clean === '/impressum' || clean === '/legal-notice') return clean;
  if (clean === '/accessibility') return '/accessibility';
  if (
    /^\/(datenschutz|privacy-policy|privacy)(?:\/(dach|ie|uk|us))?$/.test(clean)
  ) {
    return clean;
  }
  if (clean === '/danke' || clean === '/thank-you') return clean;
  return '/';
}

export function getRouteSeoMeta(
  pathname: string,
  jurisdiction: JurisdictionId,
  legalPageType: LegalPageType | null
): RouteSeoMeta {
  const copy = ROUTE_SEO_COPY[jurisdiction] || ROUTE_SEO_COPY.dach;
  const canonicalPath = resolveCanonicalPath(pathname);
  const canonicalUrl = canonicalPath === '/' ? `${ORIGIN}/` : `${ORIGIN}${canonicalPath}`;

  if (legalPageType === 'imprint') {
    return {
      title: copy.imprint.title,
      description: copy.imprint.description,
      canonicalUrl,
      lang: copy.lang,
    };
  }
  if (legalPageType === 'privacy') {
    if (canonicalPath === '/privacy/uk') {
      return {
        title: 'Privacy Policy (United Kingdom — UK GDPR & PECR) | VELTOR',
        description:
          'UK GDPR, Data Protection Act 2018, and PECR privacy disclosures for VELTOR client onboarding and private corporate naming tools, including ICO contact details.',
        canonicalUrl,
        lang: 'en-GB',
      };
    }
    if (canonicalPath === '/privacy') {
      return {
        title: 'Privacy Policy & Datenschutz-Übersicht | VELTOR',
        description:
          'Übersicht der Datenschutzhinweise von VELTOR für AT/DE (DSGVO), Irland (DPA 2018 & ePrivacy) und USA (CAN-SPAM & B2B-Hinweise).',
        canonicalUrl,
        lang: copy.lang,
      };
    }
    if (canonicalPath === '/datenschutz') {
      return {
        title: 'Datenschutzhinweise Österreich & Deutschland | VELTOR',
        description:
          'Vollständige DSGVO-Datenschutzinformationen von VELTOR für Besucher und Geschäftskunden in Österreich und Deutschland inklusive Widerspruchsrecht.',
        canonicalUrl,
        lang: 'de-AT',
      };
    }
    if (canonicalPath === '/privacy-policy') {
      return {
        title: 'Privacy Policy & Data Protection Notice | VELTOR',
        description:
          'International privacy policy for VELTOR detailing EU GDPR lawful bases, cookies, cloud processors, data retention, and data subject rights.',
        canonicalUrl,
        lang: 'en',
      };
    }
    return {
      title: copy.privacy.title,
      description: copy.privacy.description,
      canonicalUrl,
      lang: copy.lang,
    };
  }
  if (legalPageType === 'accessibility') {
    return {
      title: copy.accessibility.title,
      description: copy.accessibility.description,
      canonicalUrl,
      lang: copy.lang,
    };
  }
  if (canonicalPath === '/apply') {
    return {
      title: copy.apply.title,
      description: copy.apply.description,
      canonicalUrl,
      lang: copy.lang,
    };
  }
  return {
    title: copy.home.title,
    description: copy.home.description,
    canonicalUrl,
    lang: copy.lang,
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyNotFoundSeoMeta(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = 'de-AT';
  document.title = 'Seite nicht gefunden (404) | VELTOR';
  upsertMeta(
    'name',
    'description',
    'Die aufgerufene Seite wurde nicht gefunden. Zurück zur Startseite von VELTOR.'
  );
  upsertMeta('name', 'robots', 'noindex, follow');
  upsertMeta('property', 'og:title', 'Seite nicht gefunden (404) | VELTOR');
  upsertMeta(
    'property',
    'og:description',
    'Die aufgerufene Seite wurde nicht gefunden. Zurück zur Startseite von VELTOR.'
  );
  upsertMeta('property', 'og:url', `${ORIGIN}/`);
  document.querySelector('link[rel="canonical"]')?.remove();
}

export function applyDocumentSeoMeta(meta: RouteSeoMeta): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = meta.lang;
  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertCanonical(meta.canonicalUrl);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', meta.canonicalUrl);
}
