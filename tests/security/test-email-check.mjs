// Deterministic tests for the 3-stage email domain validation.
// Run: npm run test:email
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { createServer } from 'vite';

let server;
let emailCheck;
let resolverCalls = [];

function dnsError(code) {
  return Object.assign(new Error(`queryMx ${code}`), { code });
}

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  emailCheck = await server.ssrLoadModule('/api/_lib/email-check.ts');
});

after(async () => {
  emailCheck?.setMxResolverForTesting(null);
  await server?.close();
});

beforeEach(() => {
  resolverCalls = [];
  emailCheck.setMxResolverForTesting(async (domain) => {
    resolverCalls.push(domain);
    return [{ exchange: 'mx1.veltor-test.de', priority: 10 }];
  });
});

test('Typo: common domain typo is rejected with correction suggestion before DNS', async () => {
  const result = await emailCheck.verifyEmailDomainAndMailbox('  Max.Mustermann@GNAOL.COM ');
  assert.equal(result.valid, false);
  assert.equal(result.reason, 'domain_typo');
  assert.equal(result.suggestedDomain, 'gmail.com');
  assert.equal(result.suggestedEmail, 'max.mustermann@gmail.com');
  assert.equal(result.dnsStatus, 'skipped');
  assert.equal(result.mxFound, false);
  assert.equal(resolverCalls.length, 0);
});

test('Missing MX: definitive DNS errors are rejected as no_mx_records', async () => {
  emailCheck.setMxResolverForTesting(async (domain) => {
    resolverCalls.push(domain);
    throw dnsError('ENOTFOUND');
  });
  const notFound = await emailCheck.verifyEmailDomainAndMailbox('lead@kein-mx-domain.de');
  assert.equal(notFound.valid, false);
  assert.equal(notFound.reason, 'no_mx_records');
  assert.equal(notFound.dnsStatus, 'missing');
  assert.equal(notFound.mxFound, false);

  emailCheck.setMxResolverForTesting(async () => {
    throw dnsError('ENODATA');
  });
  const noData = await emailCheck.verifyEmailDomainAndMailbox('lead@ohne-mx-domain.de');
  assert.equal(noData.valid, false);
  assert.equal(noData.reason, 'no_mx_records');
  assert.equal(noData.dnsStatus, 'missing');
  assert.equal(noData.mxFound, false);
});

test('Valid domain: MX record present passes with dnsStatus ok', async () => {
  const result = await emailCheck.verifyEmailDomainAndMailbox('Erika.Muster@Firma-Beispiel.de');
  assert.equal(result.valid, true);
  assert.equal(result.reason, undefined);
  assert.equal(result.mxFound, true);
  assert.equal(result.dnsStatus, 'ok');
  assert.deepEqual(resolverCalls, ['firma-beispiel.de']);
});

test('Hygiene: placeholder, reserved TLD and disposable subdomains skip DNS', async () => {
  for (const email of ['test@example.com', 'x@sub.mailinator.com', 'x@server.local', 'x@firma.test']) {
    const result = await emailCheck.verifyEmailDomainAndMailbox(email);
    assert.equal(result.valid, false, email);
    assert.equal(result.reason, 'disposable_domain', email);
    assert.equal(result.dnsStatus, 'skipped', email);
  }
  assert.equal(resolverCalls.length, 0);
});

test('Temporary DNS error: SERVFAIL fails open explicitly and logs no PII', async () => {
  emailCheck.setMxResolverForTesting(async () => {
    throw dnsError('SERVFAIL');
  });
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => {
    warnings.push(args.map(String).join(' '));
  };
  let result;
  try {
    result = await emailCheck.verifyEmailDomainAndMailbox('Lead.Person@Sensible-Firma.de');
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(result.valid, true);
  assert.equal(result.mxFound, false);
  assert.equal(result.dnsStatus, 'temp_error_fail_open');
  const logText = warnings.join('\n');
  assert.match(logText, /SERVFAIL/);
  assert.doesNotMatch(logText, /Lead\.Person|Sensible-Firma/i);
});

test('Hard timeout: hanging MX lookup fails open after ~2s without leaking email/domain', async () => {
  emailCheck.setMxResolverForTesting(() => new Promise(() => {}));
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => {
    warnings.push(args.map(String).join(' '));
  };
  const started = Date.now();
  let result;
  try {
    result = await emailCheck.verifyEmailDomainAndMailbox('lead@langsame-domain.de');
  } finally {
    console.warn = originalWarn;
  }
  const elapsed = Date.now() - started;
  assert.equal(result.valid, true);
  assert.equal(result.mxFound, false);
  assert.equal(result.dnsStatus, 'temp_error_fail_open');
  assert.ok(elapsed >= 1500, `expected hard timeout around 2000ms, got ${elapsed}ms`);
  assert.ok(elapsed < 3500, `timeout too slow: ${elapsed}ms`);
  const logText = warnings.join('\n');
  assert.match(logText, /ETIMEOUT/);
  assert.doesNotMatch(logText, /langsame-domain/i);
});
