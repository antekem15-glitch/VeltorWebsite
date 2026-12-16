import type { JurisdictionId } from '../config/offerVariants';

const DACH_TIMEZONES = new Set([
  'europe/vienna',
  'europe/berlin',
  'europe/zurich',
  'europe/vaduz',
]);

/**
 * Privacy-first, zero-latency jurisdiction detection from browser language & timezone
 * (no IP geolocation call, no cookie/storage write).
 */
export function detectBrowserJurisdiction(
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
    if (lang === 'en-gb') {
      return 'uk';
    }
    if (lang === 'en' || lang.startsWith('en-')) {
      if (tz === 'europe/dublin') return 'ie';
      return 'uk';
    }
  }

  if (tz === 'europe/dublin') return 'ie';
  if (tz === 'europe/london') return 'uk';
  if (DACH_TIMEZONES.has(tz)) return 'dach';

  return 'dach';
}
