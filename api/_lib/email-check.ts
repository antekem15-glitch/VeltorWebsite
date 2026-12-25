// Server-side 3-Stage Email Domain & Hygiene Verification
// Stage 1: Syntax & Typo Detection (0 ms; typo-like domains are still DNS-verified and accepted when MX exists)
// Stage 2: Disposable / Placeholder Domain Hygiene (0 ms, before DNS)
// Stage 3: DNS MX-Record Check (node:dns/promises with 2s hard timeout + explicit temp-error fail-open)
// Optional Stage 4: External Mailbox Existence Check (when API key is configured)
import { resolveMx } from 'node:dns/promises';
import { safeServerFetch } from './security.js';
import { detectEmailDomainTypo } from './email-domain-typo.js';

export type EmailCheckReason =
  | 'invalid_syntax'
  | 'domain_typo'
  | 'disposable_domain'
  | 'no_mx_records'
  | 'mailbox_not_found'
  | 'dns_check_failed';

export type EmailDnsStatus = 'skipped' | 'ok' | 'missing' | 'error' | 'temp_error_fail_open';

export interface EmailCheckResult {
  valid: boolean;
  reason?: EmailCheckReason;
  suggestedEmail?: string;
  suggestedDomain?: string;
  mxFound: boolean;
  dnsStatus: EmailDnsStatus;
  mailboxChecked: boolean;
  mailboxExists: boolean | null;
}

const MX_LOOKUP_TIMEOUT_MS = 2_000;
const API_CHECK_TIMEOUT_MS = 3_000;

const DISPOSABLE_OR_PLACEHOLDER_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'localhost',
  'invalid',
  'mailinator.com',
  'guerrillamail.com',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'yopmail.com',
  'trashmail.com',
  'throwawaymail.com',
  'sharklasers.com',
  'getnada.com',
  'dispostable.com',
  'fakeinbox.com',
]);

const RESERVED_INVALID_TLDS = new Set(['local', 'internal', 'invalid', 'test', 'localhost']);

// Definitive DNS error codes indicating the domain or its MX records do not exist.
// ENOTFOUND covers NXDOMAIN on most resolvers; ENODATA means the name exists but has no MX RRset.
const DEFINITIVE_DNS_ERRORS = new Set(['ENOTFOUND', 'ENODATA', 'NXDOMAIN', 'NOTFOUND']);

// Explicit allowlist of genuinely temporary resolver/network failures that may fail open.
// Anything else is a programming or unexpected resolver error and must fail closed.
const TEMPORARY_DNS_ERRORS = new Set([
  'ETIMEOUT',
  'TIMEOUT',
  'ESERVFAIL',
  'SERVFAIL',
  'EAI_AGAIN',
  'ECONNREFUSED',
  'ECONNRESET',
  'EREFUSED',
]);

type MxRecord = { exchange: string; priority: number };
type MxResolverFn = (domain: string) => Promise<MxRecord[]>;

const defaultMxResolver: MxResolverFn = (domain) => resolveMx(domain);
let activeMxResolver: MxResolverFn = defaultMxResolver;

/** Test seam: override the MX resolver and restore the real one with `null`. */
export function setMxResolverForTesting(fn: MxResolverFn | null): void {
  activeMxResolver = fn ?? defaultMxResolver;
}

function sanitizeErrorTag(err: unknown): string {
  const code = (err as { code?: unknown } | null)?.code;
  const name = err instanceof Error ? err.name : '';
  const tag =
    typeof code === 'string' && code
      ? code
      : typeof name === 'string' && name
        ? name
        : 'UNKNOWN';
  return tag.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || 'UNKNOWN';
}

function isDisposableOrPlaceholderDomain(domain: string): boolean {
  const tld = domain.split('.').pop() || '';
  if (RESERVED_INVALID_TLDS.has(tld)) return true;
  for (const blocked of DISPOSABLE_OR_PLACEHOLDER_DOMAINS) {
    if (domain === blocked || domain.endsWith(`.${blocked}`)) return true;
  }
  return false;
}

export function isValidEmailSyntax(email: string): boolean {
  if (email.length < 5 || email.length > 160) return false;
  if (email.includes('..')) return false;
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(
    email
  );
}

async function resolveMxWithTimeout(domain: string): Promise<MxRecord[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      activeMxResolver(domain),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const err = new Error('MX_TIMEOUT') as Error & { code?: string };
          err.code = 'ETIMEOUT';
          reject(err);
        }, MX_LOOKUP_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function checkMailboxExistenceOptional(
  email: string
): Promise<{ checked: boolean; exists: boolean | null }> {
  const abstractKey = process.env.ABSTRACT_EMAIL_API_KEY?.trim();
  if (abstractKey) {
    try {
      const url = `https://emailvalidation.abstractapi.com/v1/?api_key=${encodeURIComponent(abstractKey)}&email=${encodeURIComponent(email)}`;
      const res = await safeServerFetch(url, { method: 'GET', timeoutMs: API_CHECK_TIMEOUT_MS });
      if (res.ok) {
        const data = (await res.json()) as { deliverability?: string };
        if (data.deliverability === 'UNDELIVERABLE') {
          return { checked: true, exists: false };
        }
        if (data.deliverability === 'DELIVERABLE' || data.deliverability === 'RISKY') {
          return { checked: true, exists: true };
        }
      }
    } catch (err) {
      // Fail-open on external verifier issues; log only non-PII context.
      console.warn(
        `[email-check] optional mailbox verifier failed: provider=abstractapi code=${sanitizeErrorTag(err)}`
      );
    }
  }

  const zeroBounceKey = process.env.ZEROBOUNCE_API_KEY?.trim();
  if (zeroBounceKey) {
    try {
      const url = `https://api.zerobounce.net/v2/validate?api_key=${encodeURIComponent(zeroBounceKey)}&email=${encodeURIComponent(email)}`;
      const res = await safeServerFetch(url, { method: 'GET', timeoutMs: API_CHECK_TIMEOUT_MS });
      if (res.ok) {
        const data = (await res.json()) as { status?: string };
        if (data.status === 'invalid') {
          return { checked: true, exists: false };
        }
        if (data.status === 'valid' || data.status === 'catch-all') {
          return { checked: true, exists: true };
        }
      }
    } catch (err) {
      // Fail-open on external verifier issues; log only non-PII context.
      console.warn(
        `[email-check] optional mailbox verifier failed: provider=zerobounce code=${sanitizeErrorTag(err)}`
      );
    }
  }

  return { checked: false, exists: null };
}

/**
 * 3-stage email validation:
 * 1) Syntax & domain typo detection (0 ms). A typo-like domain is only rejected
 *    if it has no MX records; existing domains are accepted with a suggestion hint.
 * 2) Disposable / placeholder domain hygiene (0 ms, before DNS)
 * 3) DNS MX lookup with hard timeout & explicit temporary-error fail-open
 * Note: Never logs plaintext email addresses or domains.
 */
export async function verifyEmailDomainAndMailbox(rawEmail: string): Promise<EmailCheckResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!isValidEmailSyntax(email)) {
    return {
      valid: false,
      reason: 'invalid_syntax',
      mxFound: false,
      dnsStatus: 'skipped',
      mailboxChecked: false,
      mailboxExists: null,
    };
  }

  const atIdx = email.indexOf('@');
  const local = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1).trim().toLowerCase();

  // Stage 1: Fast 0ms domain typo detection (curated + conservative fuzzy near-misses).
  // We keep the suggestion, but the domain is only rejected if DNS proves it has no MX.
  const fixedDomain = detectEmailDomainTypo(domain);
  const typoFields: Pick<EmailCheckResult, 'suggestedDomain' | 'suggestedEmail'> = fixedDomain
    ? {
        suggestedDomain: fixedDomain,
        suggestedEmail: `${local}@${fixedDomain}`,
      }
    : {};

  // Stage 2: Disposable & placeholder domain hygiene (always blocks, even if MX exists)
  if (isDisposableOrPlaceholderDomain(domain)) {
    return {
      valid: false,
      reason: 'disposable_domain',
      mxFound: false,
      dnsStatus: 'skipped',
      mailboxChecked: false,
      mailboxExists: null,
    };
  }

  // Stage 3: DNS MX lookup with hard timeout
  let mxFound = false;
  try {
    const records = await resolveMxWithTimeout(domain);
    const activeMx = (Array.isArray(records) ? records : []).filter((r) => {
      const ex = (r?.exchange || '').trim();
      return ex.length > 0 && ex !== '.';
    });
    if (activeMx.length === 0) {
      if (fixedDomain) {
        return {
          valid: false,
          reason: 'domain_typo',
          ...typoFields,
          mxFound: false,
          dnsStatus: 'missing',
          mailboxChecked: false,
          mailboxExists: null,
        };
      }
      return {
        valid: false,
        reason: 'no_mx_records',
        mxFound: false,
        dnsStatus: 'missing',
        mailboxChecked: false,
        mailboxExists: null,
      };
    }
    mxFound = true;
  } catch (err) {
    const code = sanitizeErrorTag(err);
    if (DEFINITIVE_DNS_ERRORS.has(code)) {
      if (fixedDomain) {
        return {
          valid: false,
          reason: 'domain_typo',
          ...typoFields,
          mxFound: false,
          dnsStatus: 'missing',
          mailboxChecked: false,
          mailboxExists: null,
        };
      }
      return {
        valid: false,
        reason: 'no_mx_records',
        mxFound: false,
        dnsStatus: 'missing',
        mailboxChecked: false,
        mailboxExists: null,
      };
    }
    if (TEMPORARY_DNS_ERRORS.has(code)) {
      // Explicit handling of temporary DNS failures (ETIMEOUT, SERVFAIL, ESERVFAIL, EAI_AGAIN):
      // Fail-open without logging plaintext email or domain.
      console.warn(`[email-check] DNS temporary failure (fail-open): code=${code}`);
      return {
        valid: true,
        ...typoFields,
        mxFound: false,
        dnsStatus: 'temp_error_fail_open',
        mailboxChecked: false,
        mailboxExists: null,
      };
    }
    // Unexpected resolver/programming error: fail closed, never silently accept the email.
    console.warn(`[email-check] DNS check failed (fail-closed): code=${code}`);
    return {
      valid: false,
      reason: 'dns_check_failed',
      ...typoFields,
      mxFound: false,
      dnsStatus: 'error',
      mailboxChecked: false,
      mailboxExists: null,
    };
  }

  // An existing domain with valid MX is accepted even if its name looks like a typo;
  // the suggestion is still returned so the UI can offer the correction.
  const mailbox = await checkMailboxExistenceOptional(email);
  if (mailbox.checked && mailbox.exists === false) {
    return {
      valid: false,
      reason: 'mailbox_not_found',
      ...typoFields,
      mxFound,
      dnsStatus: 'ok',
      mailboxChecked: true,
      mailboxExists: false,
    };
  }

  return {
    valid: true,
    ...typoFields,
    mxFound,
    dnsStatus: 'ok',
    mailboxChecked: mailbox.checked,
    mailboxExists: mailbox.exists,
  };
}
