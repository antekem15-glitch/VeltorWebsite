// Shared email-domain typo detection for the browser funnel and the serverless API.
// Keep this module dependency-free: it is bundled into both the client and /api.

// Curated high-confidence typos (including real domains that are classic mistypes of large providers).
const CURATED_DOMAIN_TYPOS = new Map<string, string>([
  ['gnaol.com', 'gmail.com'],
  ['gmaill.com', 'gmail.com'],
  ['gmial.com', 'gmail.com'],
  ['gmai.com', 'gmail.com'],
  ['gmal.com', 'gmail.com'],
  ['gnail.com', 'gmail.com'],
  ['gmail.con', 'gmail.com'],
  ['gil.com', 'gmail.com'],
  ['hotnail.com', 'hotmail.com'],
  ['hotmial.com', 'hotmail.com'],
  ['outlok.com', 'outlook.com'],
  ['yaho.com', 'yahoo.com'],
  ['iclod.com', 'icloud.com'],
  ['t-onlien.de', 't-online.de'],
]);

// Large consumer mailbox providers that users frequently mistype.
// Only providers with a distinctive label (>= 5 chars) are included in fuzzy matching:
// short labels such as aol.com / web.de / gmx.de collide with real business domains
// (e.g. bol.com vs aol.com) and are therefore handled by the curated list only.
const FUZZY_PROVIDERS = [
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'hotmail.de',
  'outlook.com',
  'outlook.de',
  'outlook.at',
  'yahoo.com',
  'yahoo.de',
  'icloud.com',
  'proton.me',
  'protonmail.com',
  't-online.de',
] as const;

// Legitimate mailbox providers that must never be flagged as typos of another provider
// (e.g. mail.com must not be "corrected" to gmail.com).
const KNOWN_MAILBOX_PROVIDERS = new Set<string>([
  ...FUZZY_PROVIDERS,
  'gmx.at',
  'gmx.de',
  'gmx.net',
  'gmx.com',
  'web.de',
  'aon.at',
  'aol.com',
  'mail.com',
  'me.com',
  'live.com',
]);

// Providers for which a one-character TLD typo (e.g. gmail.co, gmail.cm) is safe to flag.
const HIGH_CONFIDENCE_TLD_TYPO_PROVIDERS = new Set<string>([
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'outlook.com',
  'yahoo.com',
  'icloud.com',
  'protonmail.com',
]);

// Providers where a two-edit near miss with the same TLD and first character
// (e.g. gil.com -> gmail.com, missing "ma") is still considered a typo.
const HIGH_CONFIDENCE_DISTANCE_TWO_PROVIDERS = new Set<string>([
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'outlook.com',
  'yahoo.com',
  'icloud.com',
]);

/**
 * Optimal string alignment (Damerau-Levenshtein with adjacent transposition = 1).
 * Inputs are short ASCII domains; early length checks keep this cheap.
 */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > 2) return Math.abs(m - n);

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i]![0] = i;
  for (let j = 0; j <= n; j++) dp[0]![j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2]![j - 2]! + 1);
      }
      dp[i]![j] = best;
    }
  }
  return dp[m]![n]!;
}

/**
 * Returns the corrected domain if `rawDomain` is a known or high-confidence typo
 * of a popular mailbox provider, otherwise `null`.
 */
export function detectEmailDomainTypo(rawDomain: string): string | null {
  const domain = rawDomain.trim().toLowerCase();
  if (!domain) return null;

  const curated = CURATED_DOMAIN_TYPOS.get(domain);
  if (curated) return curated;
  if (KNOWN_MAILBOX_PROVIDERS.has(domain)) return null;

  const lastDot = domain.lastIndexOf('.');
  const tld = lastDot >= 0 ? domain.slice(lastDot + 1) : '';
  if (!tld) return null;

  let bestProvider: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const provider of FUZZY_PROVIDERS) {
    if (domain === provider) return null;
    if (Math.abs(domain.length - provider.length) > 2) continue;

    const providerLastDot = provider.lastIndexOf('.');
    const providerTld = provider.slice(providerLastDot + 1);
    const sameTld = providerTld === tld;
    const sameFirstChar = provider[0] === domain[0];

    const distance = editDistance(domain, provider);
    let allowed = false;
    if (distance === 1) {
      allowed = sameTld || HIGH_CONFIDENCE_TLD_TYPO_PROVIDERS.has(provider);
    } else if (distance === 2) {
      allowed =
        sameTld && sameFirstChar && HIGH_CONFIDENCE_DISTANCE_TWO_PROVIDERS.has(provider);
    }

    if (allowed && distance < bestDistance) {
      bestDistance = distance;
      bestProvider = provider;
    }
  }

  return bestProvider;
}

/** Convenience helper returning the corrected full email address, if any. */
export function suggestCorrectedEmail(rawEmail: string): string | null {
  const email = rawEmail.trim().toLowerCase();
  const atIdx = email.indexOf('@');
  if (atIdx <= 0) return null;
  const local = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1);
  const correctedDomain = detectEmailDomainTypo(domain);
  return correctedDomain ? `${local}@${correctedDomain}` : null;
}
