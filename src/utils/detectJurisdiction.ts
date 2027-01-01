import { clampJurisdiction, type JurisdictionId } from '../config/offerVariants';

export const REGION_STORAGE_KEY = 'veltor_jurisdiction_v1';

const AT_DE_TIMEZONES = new Set([
  'europe/vienna',
  'europe/berlin',
]);

/**
 * Privacy-first, zero-latency jurisdiction detection from browser language & timezone
 * (no IP geolocation call, no cookie/storage write).
 */
function _detectBrowserJurisdiction(
  languages?: readonly string[],
  timeZone?: string
): JurisdictionId {
  const langs = (
    languages && languages.length > 0
      ? languages
      : typeof navigator !== 'undefined'
        ? navigator.languages && navigator.languages.length > 0
          ? navigator.languages
          : navigator.language
            ? [navigator.language]
            : []
        : []
  ).map((l) => l.trim().toLowerCase());

  let tz = (timeZone || '').trim().toLowerCase();
  if (!tz && typeof Intl !== 'undefined') {
    try {
      tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
    } catch {
      tz = '';
    }
  }

  for (const lang of langs) {
    if (lang === 'de' || lang.startsWith('de-')) {
      return 'dach';
    }
    if (lang === 'en-ie' || lang === 'ga' || lang.startsWith('ga-')) {
      return 'ie';
    }
    if (lang === 'en-us') {
      return 'us';
    }
    if (lang === 'en' || lang.startsWith('en-')) {
      if (tz === 'europe/dublin') return 'ie';
      if (tz.startsWith('america/')) return 'us';
      return 'ie';
    }
  }

  if (tz === 'europe/dublin') return 'ie';
  if (AT_DE_TIMEZONES.has(tz)) return 'dach';
  if (tz.startsWith('america/')) return 'us';

  return 'dach';
}

/** Browser-language/timezone detection, clamped to currently enabled markets. */
export function detectBrowserJurisdiction(
  languages?: readonly string[],
  timeZone?: string
): JurisdictionId {
  return clampJurisdiction(_detectBrowserJurisdiction(languages, timeZone));
}

function _resolveInitialJurisdiction(pathname: string): JurisdictionId {
  if (typeof window === 'undefined') return 'dach';
  const pathRegion = pathname
    .match(/^\/(?:datenschutz|privacy-policy|privacy)\/(dach|ie|uk|us|at|de)$/)?.[1];
  if (pathRegion) {
    if (pathRegion === 'dach' || pathRegion === 'at' || pathRegion === 'de') {
      return 'dach';
    }
    if (pathRegion === 'ie' || pathRegion === 'uk') return 'ie';
    if (pathRegion === 'us') return 'us';
  }
  const params = new URLSearchParams(window.location.search);
  const qRegion = (params.get('region') || params.get('lang'))?.toLowerCase();
  if (qRegion === 'dach' || qRegion === 'de' || qRegion === 'at') {
    return 'dach';
  }
  if (qRegion === 'ie' || qRegion === 'ireland' || qRegion === 'en-ie') {
    return 'ie';
  }
  if (qRegion === 'us' || qRegion === 'usa' || qRegion === 'en-us') {
    return 'us';
  }
  if (pathname === '/impressum' || pathname === '/datenschutz' || pathname === '/danke') {
    return 'dach';
  }
  if (pathname === '/legal-notice' || pathname === '/privacy-policy' || pathname === '/thank-you') {
    try {
      const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
      if (saved === 'ie' || saved === 'us') return saved;
    } catch {
      // Ignore storage failure
    }
    const detected = detectBrowserJurisdiction();
    if (detected === 'ie' || detected === 'us') return detected;
    return 'ie';
  }
  try {
    const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
    if (saved === 'dach' || saved === 'ie' || saved === 'us') return saved;
  } catch {
    // Ignore storage failure
  }
  return detectBrowserJurisdiction();
}

/** Initial market for a path, clamped to currently enabled markets. */
export function resolveInitialJurisdiction(pathname: string): JurisdictionId {
  return clampJurisdiction(_resolveInitialJurisdiction(pathname));
}

/** Normalize country privacy URL aliases (e.g. /privacy/at or /privacy/de -> /privacy/dach). */
export function normalizeJurisdictionPath(pathname: string): string {
  const m = pathname.match(/^\/(datenschutz|privacy-policy|privacy)\/(dach|ie|us|at|de)$/);
  if (!m) return pathname;
  const region = m[2];
  const mapped: JurisdictionId =
    region === 'dach' || region === 'at' || region === 'de'
      ? 'dach'
      : region === 'ie'
        ? 'ie'
        : 'us';
  const clamped = clampJurisdiction(mapped);
  return region === clamped ? pathname : `/${m[1]}/${clamped}`;
}