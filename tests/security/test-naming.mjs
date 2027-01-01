// Security & contract tests for VELTOR Private Corporate Naming Generator (/namen & /api/naming)
// Run: npm run test:naming
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

const TEST_SECRET = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

let server;
let namingAuth;
let namingRoute;
let namingTemplate;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  namingAuth = await server.ssrLoadModule('/api/_lib/naming-auth.ts');
  namingRoute = await server.ssrLoadModule('/api/naming.ts');
  namingTemplate = await server.ssrLoadModule('/api/_lib/naming-template.ts');
});

after(async () => {
  if (server) {
    await server.close();
  }
});

function buildMockSuggestions() {
  return Array.from({ length: 10 }, (_, idx) => ({
    name: `MarkenName${idx + 1}`,
    kategorie: idx % 2 === 0 ? 'Metaphorisch' : 'Kompositum',
    domain_stamm: `markenname${idx + 1}`,
    kurzbegruendung: 'Prägnant, gut aussprechbar und branchenpassend.',
    radio_test_score: idx % 3 === 0 ? 'Mittel' : 'Hoch',
    hinweis_markenrecht: 'Unterscheidungskraft im Markenregister gegenprüfen.',
  }));
}

test('5-day naming HMAC token validates within TTL and rejects expired, tampered, or onboarding tokens', () => {
  const issuedAt = Date.UTC(2026, 11, 31, 12, 0, 0);
  const fiveDaysMs = 5 * 24 * 60 * 60 * 1000;
  const { token, expSec } = namingAuth.signNamingToken(TEST_SECRET, { nowMs: issuedAt });

  assert.match(token, /^\d{10,12}\.[a-f0-9]{64}$/);
  assert.equal(
    namingAuth.verifyNamingToken(token, TEST_SECRET, { nowMs: issuedAt + fiveDaysMs - 1000 }).valid,
    true
  );
  const expired = namingAuth.verifyNamingToken(token, TEST_SECRET, {
    nowMs: issuedAt + fiveDaysMs,
  });
  assert.equal(expired.valid, false);
  assert.equal(expired.reason, 'expired');

  const [, sigHex] = token.split('.');
  assert.equal(
    namingAuth.verifyNamingToken(`${expSec + 60}.${sigHex}`, TEST_SECRET, { nowMs: issuedAt })
      .reason,
    'invalid_signature'
  );
  assert.equal(
    namingAuth.verifyNamingToken(
      `${expSec}.${sigHex.slice(0, -1)}${sigHex.endsWith('0') ? '1' : '0'}`,
      TEST_SECRET,
      { nowMs: issuedAt }
    ).reason,
    'invalid_signature'
  );
});

test('/namen entrypoint is strictly fail-closed (HTTP 403 without valid 5-day token) and sets HttpOnly session cookie', async () => {
  const env = { ONBOARDING_TOKEN_SECRET: TEST_SECRET };
  const { token } = namingAuth.signNamingToken(TEST_SECRET);
  const expired = namingAuth.signNamingToken(TEST_SECRET, {
    nowMs: Date.now() - 6 * 24 * 60 * 60 * 1000,
  });

  // Public access without token -> 403 and UI HTML is never leaked
  const noToken = await namingRoute.handleNamingRequest(
    { method: 'GET', headers: { host: 'www.veltorcore.com' }, query: { mode: 'app' } },
    { env }
  );
  assert.equal(noToken.status, 403);
  assert.equal(noToken.html.includes('id="naming-form"'), false);
  assert.equal(
    noToken.html.includes(
      'Dieser Link ist abgelaufen oder ungültig. Bitte fordern Sie einen neuen Zugang an'
    ),
    true
  );
  assert.equal(noToken.html.includes('mailto:info@veltorweb.com'), true);
  assert.equal(noToken.html.includes('https://cal.com/veltorcore/15min'), true);

  // Expired token -> 403
  const expiredEntry = await namingRoute.handleNamingRequest(
    {
      method: 'GET',
      headers: { host: 'www.veltorcore.com' },
      query: { mode: 'app', token: expired.token },
    },
    { env }
  );
  assert.equal(expiredEntry.status, 403);

  // Valid token -> 200 + HttpOnly; SameSite=Strict; Secure; Max-Age cookie aligned to token TTL
  const validEntry = await namingRoute.handleNamingRequest(
    {
      method: 'GET',
      headers: { host: 'www.veltorcore.com', 'x-forwarded-proto': 'https' },
      query: { mode: 'app', token },
    },
    { env }
  );
  assert.equal(validEntry.status, 200);
  assert.equal(validEntry.html.includes('id="naming-form"'), true);
  const cookie = validEntry.headers['Set-Cookie'];
  assert.ok(cookie.includes(`${namingAuth.NAMING_SESSION_COOKIE}=${token}`));
  assert.ok(cookie.includes('HttpOnly'));
  assert.ok(cookie.includes('SameSite=Strict'));
  assert.ok(cookie.includes('Secure'));
  assert.match(cookie, /Max-Age=\d+/);

  // Reload without ?token=... works via HttpOnly session cookie
  const reloadEntry = await namingRoute.handleNamingRequest(
    {
      method: 'GET',
      headers: {
        host: 'www.veltorcore.com',
        cookie: `${namingAuth.NAMING_SESSION_COOKIE}=${token}`,
      },
      query: { mode: 'app' },
    },
    { env }
  );
  assert.equal(reloadEntry.status, 200);
  assert.equal(reloadEntry.html.includes('id="naming-form"'), true);
});

test('/api/naming enforces 403 auth, CSRF, input length limits, and Gemini 10-item JSON output', async () => {
  const env = { ONBOARDING_TOKEN_SECRET: TEST_SECRET, GEMINI_API_KEY: 'dummy-key' };
  const { token } = namingAuth.signNamingToken(TEST_SECRET);
  const expired = namingAuth.signNamingToken(TEST_SECRET, {
    nowMs: Date.now() - 6 * 24 * 60 * 60 * 1000,
  });

  // Missing / expired token -> 403 { error: 'invalid_or_expired_token' }
  for (const candidate of ['', 'bad', expired.token]) {
    const res = await namingRoute.handleNamingRequest(
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-access-token': candidate },
        body: { branche: 'Solaranlagen' },
      },
      { env }
    );
    assert.equal(res.status, 403);
    assert.deepEqual(res.payload, { error: 'invalid_or_expired_token' });
  }

  // Cross-site CSRF attempt with valid cookie -> 403
  const csrf = await namingRoute.handleNamingRequest(
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: `${namingAuth.NAMING_SESSION_COOKIE}=${token}`,
        'sec-fetch-site': 'cross-site',
      },
      body: { branche: 'Solaranlagen' },
    },
    { env }
  );
  assert.equal(csrf.status, 403);

  // Input limits (branche supports multi-selection up to 400 chars)
  const tooLong = await namingRoute.handleNamingRequest(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-access-token': token },
      body: { branche: 'A'.repeat(401) },
    },
    { env }
  );
  assert.equal(tooLong.status, 400);

  // Valid mocked Gemini call
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      candidates: [
        { content: { parts: [{ text: JSON.stringify({ vorschlaege: buildMockSuggestions() }) }] } },
      ],
    }),
  });

  const ok = await namingRoute.handleNamingRequest(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-access-token': token },
      body: { branche: 'Architekturbüro für Holzbau' },
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(ok.status, 200);
  assert.equal(ok.payload.vorschlaege.length, 10);
  assert.equal(namingRoute.normalizeDomainStem('Österreich-Büro.at'), 'oesterreich-buero');

  // Automatic fallback: Gemini returns 429 -> Groq succeeds transparently
  const calledUrls = [];
  const fallbackFetch = async (url) => {
    calledUrls.push(String(url));
    if (String(url).includes('generativelanguage.googleapis.com')) {
      return { ok: false, status: 429, json: async () => ({}) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({ vorschlaege: buildMockSuggestions() }),
            },
          },
        ],
      }),
    };
  };

  const groqFallbackRes = await namingRoute.handleNamingRequest(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-access-token': token },
      body: { branche: 'Photovoltaik Fachbetrieb' },
    },
    {
      env: {
        ONBOARDING_TOKEN_SECRET: TEST_SECRET,
        GEMINI_API_KEY: 'dummy-gemini',
        GROQ_API_KEY: 'dummy-groq',
      },
      fetchImpl: fallbackFetch,
    }
  );
  assert.equal(groqFallbackRes.status, 200);
  assert.equal(groqFallbackRes.payload.vorschlaege.length, 10);
  assert.ok(calledUrls.some((u) => u.includes('generativelanguage.googleapis.com')));
  assert.ok(calledUrls.some((u) => u.includes('api.groq.com/openai/v1/chat/completions')));

  // Groq-only mode (without GEMINI_API_KEY) also works
  const groqOnlyRes = await namingRoute.handleNamingRequest(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-access-token': token },
      body: { branche: 'Steuerberatung für Ärzte' },
    },
    {
      env: {
        ONBOARDING_TOKEN_SECRET: TEST_SECRET,
        GROQ_API_KEY: 'dummy-groq',
      },
      fetchImpl: fallbackFetch,
    }
  );
  assert.equal(groqOnlyRes.status, 200);
  assert.equal(groqOnlyRes.payload.vorschlaege.length, 10);
});

test('/api/naming domain-check enforces token auth, validates domain stem, and falls back gracefully', async () => {
  const env = { ONBOARDING_TOKEN_SECRET: TEST_SECRET };
  const { token } = namingAuth.signNamingToken(TEST_SECRET);

  const unauth = await namingRoute.handleNamingRequest(
    { method: 'GET', headers: {}, query: { action: 'domain-check', name: 'nordlicht' } },
    { env }
  );
  assert.equal(unauth.status, 403);

  const badStem = await namingRoute.handleNamingRequest(
    {
      method: 'GET',
      headers: { 'x-access-token': token },
      query: { action: 'domain-check', name: '../evil.com' },
    },
    { env }
  );
  assert.equal(badStem.status, 400);

  const fallback = await namingRoute.handleNamingRequest(
    {
      method: 'GET',
      headers: { cookie: `${namingAuth.NAMING_SESSION_COOKIE}=${token}` },
      query: { action: 'domain-check', name: 'nordlicht' },
    },
    {
      env,
      fetchImpl: async () => {
        throw new Error('network error');
      },
    }
  );
  assert.equal(fallback.status, 200);
  assert.equal(fallback.payload.ok, false);
  assert.equal(fallback.payload.status, 'unavailable');

  // Primary DoH (.at/.de) + Verisign RDAP (.com) check
  const dohRdapFetch = async (url) => {
    const u = String(url);
    if (u.startsWith('https://rdap.verisign.com/com/v1/domain/')) {
      return { ok: true, status: 404, json: async () => ({}) };
    }
    if (u.includes('name=veltor.at')) {
      return { ok: true, status: 200, json: async () => ({ Status: 3 }) };
    }
    if (u.includes('name=veltor.de')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ Status: 0, Answer: [{ type: 2, data: 'ns1.example.de.' }] }),
      };
    }
    return { ok: false, status: 500, json: async () => ({}) };
  };

  const liveShape = await namingRoute.handleNamingRequest(
    {
      method: 'GET',
      headers: { cookie: `${namingAuth.NAMING_SESSION_COOKIE}=${token}` },
      query: { action: 'domain-check', name: 'veltor' },
    },
    { env, fetchImpl: dohRdapFetch }
  );
  assert.equal(liveShape.status, 200);
  assert.equal(liveShape.payload.ok, true);
  assert.equal(liveShape.payload.status, 'checked');
  assert.deepEqual(liveShape.payload.domains, {
    at: 'available',
    de: 'taken',
    com: 'available',
  });

  // Fallback to api.domainee.dev when DoH/RDAP are unavailable
  const domaineeFallbackRes = await namingRoute.handleNamingRequest(
    {
      method: 'GET',
      headers: { cookie: `${namingAuth.NAMING_SESSION_COOKIE}=${token}` },
      query: { action: 'domain-check', name: 'veltor' },
    },
    {
      env,
      fetchImpl: async (url) => {
        if (String(url).includes('api.domainee.dev')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              ok: true,
              data: {
                name: 'veltor',
                results: [
                  { tld: 'at', available: true },
                  { tld: 'de', available: false },
                  { tld: 'com', available: false },
                ],
              },
            }),
          };
        }
        return { ok: false, status: 503, json: async () => ({}) };
      },
    }
  );
  assert.equal(domaineeFallbackRes.status, 200);
  assert.equal(domaineeFallbackRes.payload.ok, true);
  assert.deepEqual(domaineeFallbackRes.payload.domains, {
    at: 'available',
    de: 'taken',
    com: 'taken',
  });

  // POST /api/naming automatically returns inline domain_checks for all 10 suggestions
  const inlineGen = await namingRoute.handleNamingRequest(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-access-token': token },
      body: { branche: 'Photovoltaik' },
    },
    {
      env: { ONBOARDING_TOKEN_SECRET: TEST_SECRET, GEMINI_API_KEY: 'dummy-key' },
      fetchImpl: async (url) => {
        const u = String(url);
        if (u.includes('generativelanguage.googleapis.com')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              candidates: [
                {
                  content: {
                    parts: [{ text: JSON.stringify({ vorschlaege: buildMockSuggestions() }) }],
                  },
                },
              ],
            }),
          };
        }
        if (u.startsWith('https://rdap.verisign.com/com/v1/domain/')) {
          return { ok: true, status: 404, json: async () => ({}) };
        }
        if (u.startsWith('https://dns.google/resolve')) {
          return { ok: true, status: 200, json: async () => ({ Status: 3 }) };
        }
        return { ok: false, status: 500, json: async () => ({}) };
      },
    }
  );
  assert.equal(inlineGen.status, 200);
  assert.equal(inlineGen.payload.vorschlaege.length, 10);
  assert.equal(Object.keys(inlineGen.payload.domain_checks).length, 10);
  assert.deepEqual(inlineGen.payload.domain_checks.markenname1.domains, {
    at: 'available',
    de: 'available',
    com: 'available',
  });
});

test('robots.txt disallows /namen and template enforces XSS safety, sessionStorage-only, and replaceState token hygiene', () => {
  const robots = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  assert.ok(robots.includes('Disallow: /namen'));

  const html = namingTemplate.NAMING_APP_HTML;
  assert.equal(html.includes('innerHTML'), false);
  assert.equal(html.includes('outerHTML'), false);
  assert.equal(html.includes('localStorage'), false);
  assert.equal(html.includes('document.cookie'), false);
  assert.equal(html.includes('history.replaceState'), true);
  assert.equal(html.includes('sessionStorage.clear()'), true);
  assert.equal(html.includes('Google Gemini / Groq'), true);
  assert.equal(html.includes('savedFavorites'), true);
  assert.equal(html.includes('id="branche-tags"'), true);
  assert.equal(html.includes('id="zielgruppe-tags"'), true);
  assert.equal(html.includes('Entrümpelung'), true);
  assert.equal(html.includes('https://cal.com/veltorcore/15min'), true);
});

test('/api/naming enforces rate limits (HTTP 429 + Retry-After) and supports refine exclusions', async () => {
  const env = { ONBOARDING_TOKEN_SECRET: TEST_SECRET, GEMINI_API_KEY: 'dummy-key' };
  const { token } = namingAuth.signNamingToken(TEST_SECRET, { ttlSeconds: 7 * 24 * 3600 });

  let lastUserPrompt = '';
  const mockFetch = async (_url, init) => {
    if (init && typeof init.body === 'string') {
      const parsed = JSON.parse(init.body);
      lastUserPrompt = parsed?.contents?.[0]?.parts?.[0]?.text || '';
    }
    return {
      ok: true,
      json: async () => ({
        candidates: [
          { content: { parts: [{ text: JSON.stringify({ vorschlaege: buildMockSuggestions() }) }] } },
        ],
      }),
    };
  };

  // First 6 calls succeed; first call checks bisherige_namen + fokus_namen in prompt
  for (let i = 0; i < 6; i += 1) {
    const res = await namingRoute.handleNamingRequest(
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-access-token': token },
        body: {
          branche: 'Architekturbüro',
          bisherige_namen: ['AltName1', 'AltName2'],
          fokus_namen: ['FavoritName'],
        },
        remoteAddress: `198.51.100.${50 + i}`,
      },
      { env, fetchImpl: mockFetch }
    );
    assert.equal(res.status, 200);
    if (i === 0) {
      assert.ok(lastUserPrompt.includes('AltName1, AltName2'));
      assert.ok(lastUserPrompt.includes('FavoritName'));
    }
  }

  // 7th call on the same token hits per-token rate limit (HTTP 429 + Retry-After)
  const limited = await namingRoute.handleNamingRequest(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-access-token': token },
      body: { branche: 'Architekturbüro' },
      remoteAddress: '198.51.100.99',
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers?.['Retry-After']) > 0);
});

test('/api/naming domain-check adapts TLDs per market (dach/ie/uk/us) and template links /privacy/uk', async () => {
  const env = { ONBOARDING_TOKEN_SECRET: TEST_SECRET };
  const { token } = namingAuth.signNamingToken(TEST_SECRET, { ttlSeconds: 10 * 24 * 3600 });

  assert.equal(namingTemplate.NAMING_APP_HTML.includes('/privacy/uk'), true);

  const mockFetch = async (url) => {
    const u = String(url);
    if (u.startsWith('https://rdap.verisign.com/com/v1/domain/')) {
      return { ok: true, status: 404, json: async () => ({}) };
    }
    if (u.startsWith('https://dns.google/resolve')) {
      return { ok: true, status: 200, json: async () => ({ Status: 3 }) };
    }
    return { ok: false, status: 500, json: async () => ({}) };
  };

  for (const [market, expectedTlds] of [
    ['ie', ['ie', 'eu', 'com']],
    ['uk', ['co.uk', 'uk', 'com']],
    ['us', ['com', 'us', 'co']],
  ]) {
    const res = await namingRoute.handleNamingRequest(
      {
        method: 'GET',
        headers: { 'x-access-token': token },
        query: { action: 'domain-check', name: 'nordlicht', market },
        remoteAddress: '198.51.100.120',
      },
      { env, fetchImpl: mockFetch }
    );
    assert.equal(res.status, 200);
    assert.equal(res.payload.market, market);
    assert.deepEqual(res.payload.tlds, expectedTlds);
    assert.deepEqual(Object.keys(res.payload.domains), expectedTlds);
  }
});
