// Server-side Email Syntax, DNS MX Record & Optional Mailbox Existence Verification
import { resolveMx } from 'node:dns/promises';
import { safeServerFetch } from './security.js';

export type EmailCheckReason =
  | 'invalid_syntax'
  | 'no_mx_records'
  | 'mailbox_not_found';

export interface EmailCheckResult {
  valid: boolean;
  reason?: EmailCheckReason;
  mxFound: boolean;
  mailboxChecked: boolean;
  mailboxExists: boolean | null;
}

const MX_LOOKUP_TIMEOUT_MS = 2_500;
const API_CHECK_TIMEOUT_MS = 3_000;

const RESERVED_INVALID_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'localhost',
  'invalid',
]);

const RESERVED_INVALID_TLDS = new Set(['local', 'internal', 'invalid', 'test', 'localhost']);

// Definitive DNS error codes indicating the domain or its MX records do not exist.
const DEFINITIVE_DNS_ERRORS = new Set(['ENOTFOUND', 'ENODATA']);

export function isValidEmailSyntax(email: string): boolean {
  if (email.length < 5 || email.length > 160) return false;
  if (email.includes('..')) return false;
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(
    email
  );
}

async function resolveMxWithTimeout(domain: string): Promise<Array<{ exchange: string; priority: number }>> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      resolveMx(domain),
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
    } catch {
      // Fail-open on external verifier network/timeout issues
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
    } catch {
      // Fail-open on external verifier network/timeout issues
    }
  }

  return { checked: false, exists: null };
}

/**
 * Verifies email syntax, DNS MX records (rejecting non-existent domains and RFC 7505 Null MX),
 * and optionally checks mailbox existence when an external verifier API key is configured.
 * Transient DNS/network errors fail-open so legitimate leads are never blocked.
 */
export async function verifyEmailDomainAndMailbox(rawEmail: string): Promise<EmailCheckResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!isValidEmailSyntax(email)) {
    return {
      valid: false,
      reason: 'invalid_syntax',
      mxFound: false,
      mailboxChecked: false,
      mailboxExists: null,
    };
  }

  const domain = email.slice(email.indexOf('@') + 1);
  const tld = domain.split('.').pop() || '';
  if (RESERVED_INVALID_DOMAINS.has(domain) || RESERVED_INVALID_TLDS.has(tld)) {
    return {
      valid: false,
      reason: 'no_mx_records',
      mxFound: false,
      mailboxChecked: false,
      mailboxExists: null,
    };
  }

  let mxFound = false;
  try {
    const records = await resolveMxWithTimeout(domain);
    const activeMx = records.filter((r) => {
      const ex = (r.exchange || '').trim();
      return ex.length > 0 && ex !== '.';
    });
    if (activeMx.length === 0) {
      return {
        valid: false,
        reason: 'no_mx_records',
        mxFound: false,
        mailboxChecked: false,
        mailboxExists: null,
      };
    }
    mxFound = true;
  } catch (err) {
    const code = (err as { code?: string } | null)?.code || '';
    if (DEFINITIVE_DNS_ERRORS.has(code)) {
      return {
        valid: false,
        reason: 'no_mx_records',
        mxFound: false,
        mailboxChecked: false,
        mailboxExists: null,
      };
    }
    // Transient DNS error (timeout, EAI_AGAIN, etc.): fail-open
    return {
      valid: true,
      mxFound: false,
      mailboxChecked: false,
      mailboxExists: null,
    };
  }

  const mailbox = await checkMailboxExistenceOptional(email);
  if (mailbox.checked && mailbox.exists === false) {
    return {
      valid: false,
      reason: 'mailbox_not_found',
      mxFound,
      mailboxChecked: true,
      mailboxExists: false,
    };
  }

  return {
    valid: true,
    mxFound,
    mailboxChecked: mailbox.checked,
    mailboxExists: mailbox.exists,
  };
}
