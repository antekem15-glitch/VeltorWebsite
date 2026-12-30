// Security, validation & idempotency tests for VELTOR Project Onboarding (/onboarding)
// Run: npm run test:onboarding
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let server;
let onboardingLib;
let uploadRoute;
let submitRoute;

let ipCounter = 0;
function nextIp() {
  ipCounter += 1;
  return `203.0.113.${ipCounter}`;
}

const ORIGIN_HEADERS = {
  host: '127.0.0.1:5173',
  origin: 'http://127.0.0.1:5173',
  'sec-fetch-site': 'same-origin',
};

const PROD_HEADERS = {
  host: 'www.veltorcore.com',
  origin: 'https://www.veltorcore.com',
  'sec-fetch-site': 'same-origin',
};

const PNG_BYTES = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from('fake-png-payload'),
]);
const JPEG_BYTES = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  Buffer.from('fake-jpeg-payload'),
]);
const WEBP_BYTES = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0x10, 0x00, 0x00, 0x00]),
  Buffer.from('WEBPVP8 '),
  Buffer.from('payload'),
]);
const HEIC_BYTES = Buffer.concat([
  Buffer.from([0x00, 0x00, 0x00, 0x18]),
  Buffer.from('ftypheic'),
  Buffer.from([0x00, 0x00, 0x00, 0x00]),
  Buffer.from('mif1heic'),
]);

const SAFE_SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#111"/></svg>',
  'utf8'
);
const UNSAFE_SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
  'utf8'
);

function uploadHeaders(extra = {}) {
  return { ...ORIGIN_HEADERS, ...extra };
}

function validPayload(overrides = {}) {
  return {
    fullName: 'Maria Muster',
    role: 'Geschäftsführerin',
    email: 'maria@musterbau.at',
    phone: '+43 660 1234567',
    company: 'Musterbau GmbH',
    legalForm: 'GmbH',
    country: 'AT',
    street: 'Musterstraße 1',
    postalCode: '1010',
    city: 'Wien',
    taxId: 'ATU12345678',
    taxIdNone: false,
    billingEmail: 'rechnung@musterbau.at',
    existingWebsite: 'https://www.musterbau.at',
    desiredDomain: 'musterbau-neu.at',
    domainStatus: 'owned',
    launchWindow: '2_4_weeks',
    services: 'Altbau-Sanierung und Trockenbau in Wien.',
    about: 'Wir sind ein Familienbetrieb mit 12 Mitarbeitenden.',
    openingHours: 'Mo–Fr 07:00–17:00',
    styleNotes: 'Ruhig, hochwertig, viel Weißraum.',
    channels: ['phone', 'whatsapp', 'email', 'contact_form'],
    websitePhone: '+43 1 2345678',
    whatsapp: '+43 660 1234567',
    inquiryEmail: 'anfrage@musterbau.at',
    socialLinks: 'https://instagram.com/musterbau',
    uploads: [],
    noPhotos: true,
    rightsConfirmed: true,
    privacyAccepted: true,
    website_url: '',
    ...overrides,
  };
}

async function validSubmission(overrides = {}, options = {}) {
  const key = options.key || `onb_test_${Math.random().toString(36).slice(2)}_${Date.now()}`;
  return submitRoute.handleOnboardingSubmit({
    headers: {
      ...(options.prod ? PROD_HEADERS : ORIGIN_HEADERS),
      'content-type': 'application/json',
      'idempotency-key': key,
      ...(options.headers || {}),
    },
    body: validPayload(overrides),
    remoteAddress: options.ip || nextIp(),
  });
}

before(async () => {
  // Ensure local-dev defaults (no external calls).
  for (const key of [
    'SUPABASE_URL',
    'SUPABASE_SECRET_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN',
    'RESEND_API_KEY',
    'TELEGRAM_TOKEN',
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHAT_ID',
    'ALLOWED_USER_ID',
    'VERCEL',
  ]) {
    delete process.env[key];
  }
  delete process.env.NODE_ENV;

  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  onboardingLib = await server.ssrLoadModule('/api/_lib/onboarding.ts');
  uploadRoute = await server.ssrLoadModule('/api/onboarding-upload.ts');
  submitRoute = await server.ssrLoadModule('/api/onboarding-submit.ts');
});

after(async () => {
  if (server) await server.close();
});

// ---------------------------------------------------------------------------
// Magic-byte & upload validation
// ---------------------------------------------------------------------------

test('Magic-byte detection recognizes JPG, PNG, WebP, HEIC and SVG', () => {
  assert.equal(onboardingLib.detectImageMime(PNG_BYTES), 'image/png');
  assert.equal(onboardingLib.detectImageMime(JPEG_BYTES), 'image/jpeg');
  assert.equal(onboardingLib.detectImageMime(WEBP_BYTES), 'image/webp');
  assert.equal(onboardingLib.detectImageMime(HEIC_BYTES), 'image/heic');
  assert.equal(onboardingLib.detectImageMime(SAFE_SVG), 'image/svg+xml');
  assert.equal(onboardingLib.detectImageMime(Buffer.from('<html><body>hi</body></html>')), null);
  assert.equal(onboardingLib.detectImageMime(Buffer.from('GIF89a')), null);
});

test('Upload validation enforces kind, declared MIME vs actual bytes, SVG policy and size limits', () => {
  // Logo PNG accepted.
  const okLogo = onboardingLib.validateUploadRequest({
    kind: 'logo',
    declaredMime: 'image/png',
    body: PNG_BYTES,
  });
  assert.equal(okLogo.ok, true);
  assert.match(okLogo.upload.id, /^upl_[a-f0-9]{24}$/);
  assert.equal(okLogo.upload.kind, 'logo');
  assert.equal(okLogo.upload.storagePath, `logo/${okLogo.upload.id}.png`);

  // Mismatched declaration: JPEG bytes claimed as PNG rejected.
  assert.equal(
    onboardingLib.validateUploadRequest({
      kind: 'logo',
      declaredMime: 'image/png',
      body: JPEG_BYTES,
    }).ok,
    false
  );

  // HTML masquerading as PNG rejected.
  assert.equal(
    onboardingLib.validateUploadRequest({
      kind: 'photo',
      declaredMime: 'image/png',
      body: Buffer.from('<html><script>alert(1)</script></html>'),
    }).ok,
    false
  );

  // HEIC photo accepted for photo kind, but SVG not allowed for photos.
  assert.equal(
    onboardingLib.validateUploadRequest({
      kind: 'photo',
      declaredMime: 'image/heic',
      body: HEIC_BYTES,
    }).ok,
    true
  );
  assert.equal(
    onboardingLib.validateUploadRequest({
      kind: 'photo',
      declaredMime: 'image/svg+xml',
      body: SAFE_SVG,
    }).ok,
    false
  );

  // SVG allowed for logo only when safe; unsafe SVG rejected.
  assert.equal(
    onboardingLib.validateUploadRequest({
      kind: 'logo',
      declaredMime: 'image/svg+xml',
      body: SAFE_SVG,
    }).ok,
    true
  );
  assert.equal(
    onboardingLib.validateUploadRequest({
      kind: 'logo',
      declaredMime: 'image/svg+xml',
      body: UNSAFE_SVG,
    }).ok,
    false
  );

  // SVG size cap (1 MB) and general 4 MB cap.
  const oversizedSvg = Buffer.concat([
    Buffer.from('<svg xmlns="http://www.w3.org/2000/svg">'),
    Buffer.alloc(1024 * 1024, 0x20),
    Buffer.from('</svg>'),
  ]);
  const svgTooLarge = onboardingLib.validateUploadRequest({
    kind: 'logo',
    declaredMime: 'image/svg+xml',
    body: oversizedSvg,
  });
  assert.equal(svgTooLarge.ok, false);
  assert.equal(svgTooLarge.status, 413);

  const oversizedPng = Buffer.concat([
    PNG_BYTES,
    Buffer.alloc(4 * 1024 * 1024, 0x00),
  ]);
  const pngTooLarge = onboardingLib.validateUploadRequest({
    kind: 'photo',
    declaredMime: 'image/png',
    body: oversizedPng,
  });
  assert.equal(pngTooLarge.ok, false);
  assert.equal(pngTooLarge.status, 413);

  // Invalid kind.
  const badKind = onboardingLib.validateUploadRequest({
    kind: 'video',
    declaredMime: 'image/png',
    body: PNG_BYTES,
  });
  assert.equal(badKind.ok, false);
  assert.equal(badKind.status, 400);
});

// ---------------------------------------------------------------------------
// Upload endpoint
// ---------------------------------------------------------------------------

test('Upload endpoint enforces method, same-origin, type and magic bytes', async () => {
  const method = await uploadRoute.handleOnboardingUpload({
    method: 'GET',
    headers: uploadHeaders({ 'content-type': 'image/png' }),
    body: PNG_BYTES,
    kind: 'logo',
    remoteAddress: nextIp(),
  });
  assert.equal(method.status, 405);

  const crossOrigin = await uploadRoute.handleOnboardingUpload({
    method: 'POST',
    headers: uploadHeaders({
      'content-type': 'image/png',
      origin: 'https://evil.example',
      'sec-fetch-site': 'cross-site',
    }),
    body: PNG_BYTES,
    kind: 'logo',
    remoteAddress: nextIp(),
  });
  assert.equal(crossOrigin.status, 403);

  const badKind = await uploadRoute.handleOnboardingUpload({
    method: 'POST',
    headers: uploadHeaders({ 'content-type': 'image/png' }),
    body: PNG_BYTES,
    kind: 'banner',
    remoteAddress: nextIp(),
  });
  assert.equal(badKind.status, 400);

  const wrongDeclaredType = await uploadRoute.handleOnboardingUpload({
    method: 'POST',
    headers: uploadHeaders({ 'content-type': 'text/html' }),
    body: PNG_BYTES,
    kind: 'logo',
    remoteAddress: nextIp(),
  });
  assert.equal(wrongDeclaredType.status, 415);

  const spoofedBody = await uploadRoute.handleOnboardingUpload({
    method: 'POST',
    headers: uploadHeaders({ 'content-type': 'image/png' }),
    body: Buffer.from('not really a png'),
    kind: 'logo',
    remoteAddress: nextIp(),
  });
  assert.equal(spoofedBody.status, 415);

  const empty = await uploadRoute.handleOnboardingUpload({
    method: 'POST',
    headers: uploadHeaders({ 'content-type': 'image/png' }),
    body: Buffer.alloc(0),
    kind: 'logo',
    remoteAddress: nextIp(),
  });
  assert.equal(empty.status, 400);
});

test('Upload endpoint accepts valid binary in local dev without persistence and fails closed in production', async () => {
  const ok = await uploadRoute.handleOnboardingUpload({
    method: 'POST',
    headers: uploadHeaders({ 'content-type': 'image/png' }),
    body: PNG_BYTES,
    kind: 'logo',
    remoteAddress: nextIp(),
  });
  assert.equal(ok.status, 201);
  assert.equal(ok.payload.ok, true);
  assert.match(ok.payload.upload.id, /^upl_[a-f0-9]{24}$/);
  assert.equal(ok.payload.upload.kind, 'logo');
  assert.equal(ok.payload.upload.type, 'image/png');
  assert.equal(ok.payload.upload.size, PNG_BYTES.length);

  const okSvg = await uploadRoute.handleOnboardingUpload({
    method: 'POST',
    headers: uploadHeaders({ 'content-type': 'image/svg+xml' }),
    body: SAFE_SVG,
    kind: 'logo',
    remoteAddress: nextIp(),
  });
  assert.equal(okSvg.status, 201);
  assert.equal(okSvg.payload.upload.type, 'image/svg+xml');

  const okPhoto = await uploadRoute.handleOnboardingUpload({
    method: 'POST',
    headers: uploadHeaders({ 'content-type': 'image/heic' }),
    body: HEIC_BYTES,
    kind: 'photo',
    remoteAddress: nextIp(),
  });
  assert.equal(okPhoto.status, 201);
  assert.equal(okPhoto.payload.upload.type, 'image/heic');

  // Production without Supabase must fail closed with 503.
  process.env.VERCEL = '1';
  try {
    const prod = await uploadRoute.handleOnboardingUpload({
      method: 'POST',
      headers: { ...PROD_HEADERS, 'content-type': 'image/png' },
      body: PNG_BYTES,
      kind: 'logo',
      remoteAddress: nextIp(),
    });
    assert.equal(prod.status, 503);
    assert.equal(prod.payload.ok, false);
    assert.equal(prod.payload.code, 'STORAGE_NOT_CONFIGURED');
  } finally {
    delete process.env.VERCEL;
  }
});

// ---------------------------------------------------------------------------
// Payload validation
// ---------------------------------------------------------------------------

test('Payload validation enforces required fields, tax-ID formats per country, channels and uploads', () => {
  const ok = onboardingLib.validateOnboardingPayload(validPayload());
  assert.equal(ok.ok, true);
  assert.equal(ok.payload.email, 'maria@musterbau.at');
  assert.equal(ok.payload.existingWebsite, 'musterbau.at');
  assert.equal(ok.payload.desiredDomain, 'musterbau-neu.at');

  // Missing core fields.
  const empty = onboardingLib.validateOnboardingPayload({});
  assert.equal(empty.ok, false);
  for (const key of ['fullName', 'email', 'company', 'country', 'street', 'postalCode', 'city', 'rightsConfirmed', 'privacyAccepted']) {
    assert.ok(empty.fieldErrors[key], `expected error for ${key}`);
  }
  const missingTax = onboardingLib.validateOnboardingPayload(validPayload({ taxId: '' }));
  assert.equal(missingTax.ok, false);
  assert.ok(missingTax.fieldErrors.taxId);

  // Country-specific tax-ID formats.
  const validTax = [
    ['AT', 'ATU12345678'],
    ['DE', 'DE123456789'],
    ['CH', 'CHE-123.456.789'],
    ['IE', 'IE1234567A'],
    ['IE', '1234567A'],
    ['US', '12-3456789'],
    ['US', '123456789'],
  ];
  for (const [country, taxId] of validTax) {
    const res = onboardingLib.validateOnboardingPayload(validPayload({ country, taxId }));
    assert.equal(res.ok, true, `expected valid tax id for ${country}: ${taxId}`);
  }
  const invalidTax = onboardingLib.validateOnboardingPayload(
    validPayload({ country: 'AT', taxId: 'DE123456789' })
  );
  assert.equal(invalidTax.ok, false);
  assert.ok(invalidTax.fieldErrors.taxId);

  // "No tax ID" opt-out bypasses requirement.
  const noTax = onboardingLib.validateOnboardingPayload(
    validPayload({ country: 'AT', taxId: '', taxIdNone: true })
  );
  assert.equal(noTax.ok, true);
  assert.equal(noTax.payload.taxId, '');

  // Unknown country / invalid channels / invalid upload items rejected.
  assert.equal(
    onboardingLib.validateOnboardingPayload(validPayload({ country: 'FR' })).ok,
    false
  );
  assert.equal(
    onboardingLib.validateOnboardingPayload(validPayload({ channels: ['fax'] })).ok,
    false
  );
  assert.equal(
    onboardingLib.validateOnboardingPayload(
      validPayload({ uploads: [{ id: 'bad', kind: 'logo', name: 'x.png', size: 10, type: 'image/png' }] })
    ).ok,
    false
  );

  // Duplicate upload ID & over-limit counts rejected.
  const uplId = 'upl_0123456789abcdef01234567';
  const dup = onboardingLib.validateOnboardingPayload(
    validPayload({
      uploads: [
        { id: uplId, kind: 'logo', name: 'a.png', size: 10, type: 'image/png' },
        { id: uplId, kind: 'photo', name: 'b.png', size: 10, type: 'image/png' },
      ],
    })
  );
  assert.equal(dup.ok, false);
  assert.ok(dup.fieldErrors.uploads);

  const tooManyLogos = [0, 1, 2].map((n) => ({
    id: `upl_0123456789abcdef0123456${n}`,
    kind: 'logo',
    name: `logo${n}.png`,
    size: 10,
    type: 'image/png',
  }));
  const logosRes = onboardingLib.validateOnboardingPayload(validPayload({ uploads: tooManyLogos }));
  assert.equal(logosRes.ok, false);
  assert.ok(logosRes.fieldErrors.uploads);

  // SVG on photo or oversized SVG reference rejected.
  const svgPhoto = onboardingLib.validateOnboardingPayload(
    validPayload({
      uploads: [
        { id: uplId, kind: 'photo', name: 'x.svg', size: 100, type: 'image/svg+xml' },
      ],
    })
  );
  assert.equal(svgPhoto.ok, false);

  // noPhotos silently cleared when photos exist (not an error).
  const withPhoto = onboardingLib.validateOnboardingPayload(
    validPayload({
      uploads: [
        { id: uplId, kind: 'photo', name: 'team.jpg', size: 2048, type: 'image/jpeg' },
      ],
      noPhotos: true,
    })
  );
  assert.equal(withPhoto.ok, true);
  assert.equal(withPhoto.payload.noPhotos, false);
});

// ---------------------------------------------------------------------------
// Submit endpoint
// ---------------------------------------------------------------------------

test('Submit endpoint enforces JSON content-type, same-origin, allowlist and idempotency key', async () => {
  const noJson = await submitRoute.handleOnboardingSubmit({
    headers: { ...ORIGIN_HEADERS, 'content-type': 'text/plain' },
    body: validPayload(),
    remoteAddress: nextIp(),
  });
  assert.equal(noJson.status, 415);

  const crossOrigin = await submitRoute.handleOnboardingSubmit({
    headers: {
      'content-type': 'application/json',
      'idempotency-key': 'onb_test_cross_origin_12345',
      origin: 'https://evil.example',
      'sec-fetch-site': 'cross-site',
      host: '127.0.0.1:5173',
    },
    body: validPayload(),
    remoteAddress: nextIp(),
  });
  assert.equal(crossOrigin.status, 403);

  const unexpected = await submitRoute.handleOnboardingSubmit({
    headers: {
      ...ORIGIN_HEADERS,
      'content-type': 'application/json',
      'idempotency-key': 'onb_test_unexpected_0001',
    },
    body: { ...validPayload(), adminOverride: true },
    remoteAddress: nextIp(),
  });
  assert.equal(unexpected.status, 400);

  const badKey = await submitRoute.handleOnboardingSubmit({
    headers: {
      ...ORIGIN_HEADERS,
      'content-type': 'application/json',
      'idempotency-key': 'short',
    },
    body: validPayload(),
    remoteAddress: nextIp(),
  });
  assert.equal(badKey.status, 400);

  const invalidPayload = await validSubmission({ email: 'not-an-email' });
  assert.equal(invalidPayload.status, 422);
  assert.ok(invalidPayload.payload.fieldErrors.email);

  const badTax = await validSubmission({ country: 'DE', taxId: 'ATU12345678' });
  assert.equal(badTax.status, 422);
  assert.ok(badTax.payload.fieldErrors.taxId);
});

test('Honeypot submissions receive fake success without persistence', async () => {
  const res = await validSubmission({ website_url: 'https://spam.example' });
  assert.equal(res.status, 200);
  assert.equal(res.payload.ok, true);
  assert.match(res.payload.referenceId, /^ONB-[A-Z0-9-]{6,40}$/);
  assert.equal(res.payload.confirmationEmailSent, false);
});

test('Valid submission returns reference ID; same key+payload is idempotent; changed payload conflicts', async () => {
  const key = 'onb_idem_test_000001';

  const first = await validSubmission({}, { key });
  assert.equal(first.status, 201);
  assert.equal(first.payload.ok, true);
  assert.match(first.payload.referenceId, /^ONB-[A-Z0-9-]{6,40}$/);
  assert.equal(first.payload.confirmationEmailSent, false);

  const replay = await validSubmission({}, { key });
  assert.equal(replay.status, 200);
  assert.equal(replay.payload.duplicate, true);
  assert.equal(replay.payload.referenceId, first.payload.referenceId);

  const conflict = await validSubmission({ company: 'Andere Firma GmbH' }, { key });
  assert.equal(conflict.status, 409);
  assert.equal(conflict.payload.ok, false);

  // Different key with same payload is a separate submission.
  const second = await validSubmission({}, { key: 'onb_idem_test_000002' });
  assert.equal(second.status, 201);
  assert.notEqual(second.payload.referenceId, first.payload.referenceId);
});

test('Submit with referenced uploads passes in local dev and fails closed in production without storage', async () => {
  const approvedUploadId = 'upl_0123456789abcdef01234567';
  const withUpload = await validSubmission({
    uploads: [
      {
        id: approvedUploadId,
        kind: 'logo',
        name: 'logo.png',
        size: PNG_BYTES.length,
        type: 'image/png',
      },
    ],
    noPhotos: false,
  });
  assert.equal(withUpload.status, 201);

  process.env.VERCEL = '1';
  try {
    const prodUpload = await validSubmission(
      {
        uploads: [
          {
            id: approvedUploadId,
            kind: 'logo',
            name: 'logo.png',
            size: PNG_BYTES.length,
            type: 'image/png',
          },
        ],
        noPhotos: false,
      },
      { prod: true }
    );
    assert.equal(prodUpload.status, 503);

    const prodPlain = await validSubmission({}, { prod: true });
    assert.equal(prodPlain.status, 503);
    assert.equal(prodPlain.payload.ok, false);
  } finally {
    delete process.env.VERCEL;
  }
});

test('Telegram alert contains only internal reference metadata, never PII or form content', async () => {
  const security = await server.ssrLoadModule('/api/_lib/security.ts');
  security.setDnsLookupForTesting(async () => [{ address: '93.184.216.34', family: 4 }]);
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), body: typeof init?.body === 'string' ? init.body : '' });
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  process.env.TELEGRAM_TOKEN = '123456789:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  process.env.ALLOWED_USER_ID = '123456789';
  try {
    const res = await validSubmission({
      fullName: 'Geheime Person',
      email: 'secret.person@example.at',
      phone: '+43 660 9998887',
      company: 'Geheimfirma GmbH',
      services: 'Vertrauliche Leistungsbeschreibung',
    });
    assert.equal(res.status, 201);

    const telegramCall = calls.find((call) => call.url.includes('api.telegram.org'));
    assert.ok(telegramCall, 'expected a Telegram sendMessage call');
    const text = JSON.parse(telegramCall.body).text;
    assert.ok(text.includes(res.payload.referenceId));
    for (const pii of [
      'Geheime Person',
      'secret.person@example.at',
      '9998887',
      'Geheimfirma',
      'Vertrauliche',
    ]) {
      assert.ok(!text.includes(pii), `Telegram alert leaked PII: ${pii}`);
    }
  } finally {
    globalThis.fetch = originalFetch;
    security.setDnsLookupForTesting(null);
    delete process.env.TELEGRAM_TOKEN;
    delete process.env.ALLOWED_USER_ID;
  }
});

test('Production submit rejects HTTP origin', async () => {
  process.env.VERCEL = '1';
  try {
    const res = await submitRoute.handleOnboardingSubmit({
      headers: {
        host: 'www.veltorcore.com',
        origin: 'http://www.veltorcore.com',
        'sec-fetch-site': 'same-origin',
        'content-type': 'application/json',
        'idempotency-key': 'onb_prod_http_origin_0001',
      },
      body: validPayload(),
      remoteAddress: nextIp(),
    });
    assert.equal(res.status, 403);
  } finally {
    delete process.env.VERCEL;
  }
});
