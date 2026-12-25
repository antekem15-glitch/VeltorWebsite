// Deterministic tests for the 3-stage email domain validation.
// Run: npm run test:email
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { createServer } from 'vite';

let server;
let emailCheck;
let verifyRoute;
let leadCaptureRoute;
let resolverCalls = [];
let rateLimitCounter = 0;

const verifyHeaders = {
  host: '127.0.0.1:5199',
  origin: 'http://127.0.0.1:5199',
  'content-type': 'application/json',
  'sec-fetch-site': 'same-origin',
};

async function postVerify(email) {
  // Distinct remote addresses keep route tests independent of the 24/10min rate limit.
  rateLimitCounter += 1;
  return verifyRoute.handleVerifyEmail({
    headers: verifyHeaders,
    body: { email },
    remoteAddress: `203.0.113.${rateLimitCounter}`,
  });
}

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
  verifyRoute = await server.ssrLoadModule('/api/verify-email.ts');
  leadCaptureRoute = await server.ssrLoadModule('/api/lead-capture.ts');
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

test('Typo with existing MX: domain is accepted with correction suggestion', async () => {
  const result = await emailCheck.verifyEmailDomainAndMailbox('  Max.Mustermann@GNAOL.COM ');
  assert.equal(result.valid, true);
  assert.equal(result.reason, undefined);
  assert.equal(result.suggestedDomain, 'gmail.com');
  assert.equal(result.suggestedEmail, 'max.mustermann@gmail.com');
  assert.equal(result.dnsStatus, 'ok');
  assert.equal(result.mxFound, true);
  assert.deepEqual(resolverCalls, ['gnaol.com']);
});

test('Typo without MX: domain is rejected as domain_typo with correction suggestion after DNS', async () => {
  const cases = [
    ['test@gnaol.com', 'test@gmail.com'],
    ['max@gmail.co', 'max@gmail.com'],
    ['max@gmail.cm', 'max@gmail.com'],
    ['max@gamil.com', 'max@gmail.com'],
    ['max@hotmial.com', 'max@hotmail.com'],
  ];
  for (const [email, suggestedEmail] of cases) {
    resolverCalls = [];
    emailCheck.setMxResolverForTesting(async (domain) => {
      resolverCalls.push(domain);
      throw dnsError('ENOTFOUND');
    });
    const result = await emailCheck.verifyEmailDomainAndMailbox(email);
    assert.equal(result.valid, false, email);
    assert.equal(result.reason, 'domain_typo', email);
    assert.equal(result.suggestedEmail, suggestedEmail, email);
    assert.equal(result.dnsStatus, 'missing', email);
    assert.equal(result.mxFound, false, email);
    assert.equal(resolverCalls.length, 1, email);
  }
});

test('Typo fuzzy: near-miss domains with MX are accepted with suggestion (incl. gil.com)', async () => {
  const cases = [
    ['ante.katic18@gil.com', 'ante.katic18@gmail.com'],
    ['max@gmail.co', 'max@gmail.com'],
    ['max@gmail.cm', 'max@gmail.com'],
    ['max@gamil.com', 'max@gmail.com'],
    ['max@hotmial.com', 'max@hotmail.com'],
  ];
  for (const [email, suggestedEmail] of cases) {
    const result = await emailCheck.verifyEmailDomainAndMailbox(email);
    assert.equal(result.valid, true, email);
    assert.equal(result.reason, undefined, email);
    assert.equal(result.suggestedEmail, suggestedEmail, email);
    assert.equal(result.mxFound, true, email);
    assert.equal(result.dnsStatus, 'ok', email);
  }
  assert.ok(resolverCalls.length > 0);
});

test('Typo fuzzy: real mailbox providers and unrelated domains are not misflagged', async () => {
  for (const email of [
    'a@gmail.com',
    'a@googlemail.com',
    'a@gmx.de',
    'a@gmx.com',
    'a@web.de',
    'a@mail.com',
    'a@aol.com',
    'a@bol.com',
    'a@gmail.de',
  ]) {
    const result = await emailCheck.verifyEmailDomainAndMailbox(email);
    assert.equal(result.reason, undefined, `${email} must not be a typo`);
    assert.equal(result.valid, true, email);
    assert.equal(result.dnsStatus, 'ok', email);
  }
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

test('Routing: API routes are pinned to the Node.js runtime for dns/promises', () => {
  assert.equal(verifyRoute.runtime, 'nodejs');
  assert.equal(leadCaptureRoute.runtime, 'nodejs');
});

test('Unknown resolver error: fails closed instead of silently accepting the address', async () => {
  emailCheck.setMxResolverForTesting(async () => {
    throw new TypeError('unexpected resolver bug for secret-domain.example');
  });
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => {
    warnings.push(args.map(String).join(' '));
  };
  let result;
  try {
    result = await emailCheck.verifyEmailDomainAndMailbox('person@secret-domain.example');
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(result.valid, false);
  assert.equal(result.reason, 'dns_check_failed');
  assert.equal(result.dnsStatus, 'error');
  assert.equal(result.mxFound, false);
  const logText = warnings.join('\n');
  assert.match(logText, /fail-closed/);
  assert.doesNotMatch(logText, /secret-domain|person@/i);
});

test('HTTP route: typo domain with MX (gnaol.com) returns 200 with suggestion warning', async () => {
  const res = await postVerify('test@gnaol.com');
  assert.equal(res.status, 200);
  assert.equal(res.payload.ok, true);
  assert.equal(res.payload.valid, true);
  assert.equal(res.payload.reason, null);
  assert.equal(res.payload.suggestedEmail, 'test@gmail.com');
  assert.equal(res.payload.mxFound, true);
  assert.equal(res.payload.dnsStatus, 'ok');
  assert.match(String(res.payload.warning), /Did you mean test@gmail\.com\?/);
  assert.match(String(res.payload.warning), /accepted/i);
  assert.deepEqual(resolverCalls, ['gnaol.com']);
});

test('HTTP route: gil.com typo with MX returns 200 with gmail.com suggestion warning', async () => {
  const res = await postVerify('ante.katic18@gil.com');
  assert.equal(res.status, 200);
  assert.equal(res.payload.ok, true);
  assert.equal(res.payload.valid, true);
  assert.equal(res.payload.reason, null);
  assert.equal(res.payload.suggestedEmail, 'ante.katic18@gmail.com');
  assert.equal(res.payload.mxFound, true);
  assert.equal(res.payload.dnsStatus, 'ok');
  assert.match(String(res.payload.warning), /Did you mean ante\.katic18@gmail\.com\?/);
  assert.deepEqual(resolverCalls, ['gil.com']);
});

test('HTTP route: typo domain without MX returns 400 with correction hint', async () => {
  emailCheck.setMxResolverForTesting(async (domain) => {
    resolverCalls.push(domain);
    throw dnsError('ENOTFOUND');
  });
  const res = await postVerify('test@gnaol.com');
  assert.equal(res.status, 400);
  assert.equal(res.payload.ok, false);
  assert.equal(res.payload.valid, false);
  assert.equal(res.payload.reason, 'domain_typo');
  assert.equal(res.payload.suggestedEmail, 'test@gmail.com');
  assert.equal(res.payload.dnsStatus, 'missing');
  assert.match(String(res.payload.error), /Did you mean test@gmail\.com\?/);
  assert.deepEqual(resolverCalls, ['gnaol.com']);
});

test('HTTP route: missing MX (ENOTFOUND / ENODATA) returns 400 with clear error', async () => {
  for (const code of ['ENOTFOUND', 'ENODATA']) {
    emailCheck.setMxResolverForTesting(async () => {
      throw dnsError(code);
    });
    const res = await postVerify('test@asdfghjkl-gibts-nicht-12345.com');
    assert.equal(res.status, 400, code);
    assert.equal(res.payload.ok, false, code);
    assert.equal(res.payload.valid, false, code);
    assert.equal(res.payload.reason, 'no_mx_records', code);
    assert.equal(res.payload.dnsStatus, 'missing', code);
    assert.match(String(res.payload.error), /no valid mail server/i, code);
  }
});

test('HTTP route: valid domain returns 200 with ok/valid true', async () => {
  const res = await postVerify('info@veltorcore.com');
  assert.equal(res.status, 200);
  assert.equal(res.payload.ok, true);
  assert.equal(res.payload.valid, true);
  assert.equal(res.payload.reason, null);
  assert.equal(res.payload.error, null);
  assert.equal(res.payload.mxFound, true);
  assert.equal(res.payload.dnsStatus, 'ok');
});

test('HTTP route: temporary SERVFAIL/ESERVFAIL fails open with 200 + warning and no PII log', async () => {
  for (const code of ['SERVFAIL', 'ESERVFAIL']) {
    emailCheck.setMxResolverForTesting(async () => {
      throw dnsError(code);
    });
    const warnings = [];
    const originalWarn = console.warn;
    console.warn = (...args) => {
      warnings.push(args.map(String).join(' '));
    };
    let res;
    try {
      res = await postVerify('Lead.Person@Sensible-Firma.de');
    } finally {
      console.warn = originalWarn;
    }
    assert.equal(res.status, 200, code);
    assert.equal(res.payload.ok, true, code);
    assert.equal(res.payload.valid, true, code);
    assert.equal(res.payload.dnsStatus, 'temp_error_fail_open', code);
    assert.match(String(res.payload.warning), /temporarily unavailable/i, code);
    const logText = warnings.join('\n');
    assert.match(logText, new RegExp(code));
    assert.doesNotMatch(logText, /Lead\.Person|Sensible-Firma/i);
  }
});

test('HTTP route: unexpected internal resolver error fails closed with 400', async () => {
  emailCheck.setMxResolverForTesting(async () => {
    throw new TypeError('boom');
  });
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => {
    warnings.push(args.map(String).join(' '));
  };
  let res;
  try {
    res = await postVerify('lead@irgendeine-firma.de');
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(res.status, 400);
  assert.equal(res.payload.valid, false);
  assert.equal(res.payload.reason, 'dns_check_failed');
  assert.match(String(res.payload.error), /could not be verified/i);
  assert.doesNotMatch(warnings.join('\n'), /irgendeine-firma|lead@/i);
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
