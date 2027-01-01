// Security & schema tests for the VELTOR Client Onboarding Portal (/onboarding/:slug)
// Run: node --test tests/security/test-onboarding.mjs
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

const TEST_SECRET = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0';

let server;
let securityLib;
let onboardingAuth;
let uploadRoute;
let submitRoute;
let onboardingOptions;
let onboardingPdf;

before(async () => {
  process.env.ONBOARDING_TOKEN_SECRET = TEST_SECRET;
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  securityLib = await server.ssrLoadModule('/api/_lib/security.ts');
  onboardingAuth = await server.ssrLoadModule('/api/_lib/onboarding-auth.ts');
  uploadRoute = await server.ssrLoadModule('/api/onboarding-upload-url.ts');
  submitRoute = await server.ssrLoadModule('/api/onboarding-submit.ts');
  onboardingOptions = await server.ssrLoadModule('/src/data/onboardingOptions.ts');
  onboardingPdf = await server.ssrLoadModule('/src/utils/onboardingPdf.ts');
});

after(async () => {
  if (server) {
    await server.close();
  }
});

test('HMAC onboarding invite token verifies valid slug, enforces 14-day expiry, and rejects tampering', () => {
  const issuedAt = Date.UTC(2026, 11, 31, 12, 0, 0);
  const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  const token = onboardingAuth.signOnboardingToken('muster-bau-gmbh', TEST_SECRET, {
    nowMs: issuedAt,
  });

  // Valid immediately and just before 14 days
  const okCheck = onboardingAuth.verifyOnboardingToken('muster-bau-gmbh', token, {
    nowMs: issuedAt + fourteenDaysMs - 1000,
  });
  assert.equal(okCheck.valid, true);
  assert.equal(okCheck.reason, 'ok');
  assert.equal(okCheck.expiresAt, issuedAt + fourteenDaysMs);

  // Expired at exactly 14 days
  const expiredCheck = onboardingAuth.verifyOnboardingToken('muster-bau-gmbh', token, {
    nowMs: issuedAt + fourteenDaysMs,
  });
  assert.equal(expiredCheck.valid, false);
  assert.equal(expiredCheck.reason, 'expired');

  // Wrong slug, tampered signature, tampered timestamp, empty, and legacy v1 format all rejected
  assert.equal(
    onboardingAuth.verifyOnboardingToken('other-company', token, { nowMs: issuedAt }).valid,
    false
  );
  assert.equal(
    onboardingAuth.verifyOnboardingToken('muster-bau-gmbh', `${token.slice(0, -1)}X`, {
      nowMs: issuedAt,
    }).valid,
    false
  );
  const [expPart, sigPart] = token.split('.');
  assert.equal(
    onboardingAuth.verifyOnboardingToken('muster-bau-gmbh', `${Number(expPart) + 86400}.${sigPart}`, {
      nowMs: issuedAt,
    }).reason,
    'invalid_token'
  );
  assert.equal(onboardingAuth.verifyOnboardingToken('muster-bau-gmbh', '').valid, false);
  assert.equal(
    onboardingAuth.verifyOnboardingToken('muster-bau-gmbh', sigPart, { nowMs: issuedAt }).valid,
    false
  );
  assert.equal(
    onboardingAuth.normalizeSupabaseOrigin('https://demo.supabase.co/rest/v1/'),
    'https://demo.supabase.co'
  );
  assert.equal(
    onboardingAuth.normalizeSupabaseOrigin('https://demo.supabase.co/rest/v1/leads'),
    'https://demo.supabase.co'
  );
  assert.equal(
    onboardingAuth.normalizeSupabaseOrigin('https://demo.supabase.co'),
    'https://demo.supabase.co'
  );
  assert.equal(onboardingAuth.normalizeSupabaseOrigin('http://demo.supabase.co'), null);
});

test('Upload metadata validator blocks SVG, HTML, executables, and oversized files', () => {
  assert.equal(
    onboardingAuth.validateUploadMetadata({
      category: 'logo',
      fileName: 'logo.svg',
      mimeType: 'image/svg+xml',
      sizeBytes: 2048,
    }).ok,
    false
  );
  assert.equal(
    onboardingAuth.validateUploadMetadata({
      category: 'team',
      fileName: 'evil.html',
      mimeType: 'text/html',
      sizeBytes: 1024,
    }).ok,
    false
  );
  assert.equal(
    onboardingAuth.validateUploadMetadata({
      category: 'team',
      fileName: 'portrait.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 30 * 1024 * 1024,
    }).ok,
    false
  );
  assert.equal(
    onboardingAuth.validateUploadMetadata({
      category: 'video',
      fileName: 'walkthrough.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 180 * 1024 * 1024,
    }).ok,
    true
  );
  const sanitized = onboardingAuth.validateUploadMetadata({
    category: 'logo',
    fileName: '../../etc/passwd.png',
    mimeType: 'image/png',
    sizeBytes: 4096,
  });
  assert.equal(sanitized.ok, true);
  assert.equal(sanitized.safeFileName, 'passwd.png');

  // iPhone HEIC photo + empty browser MIME (macOS Finder drag-and-drop) resolve cleanly
  const heicCheck = onboardingAuth.validateUploadMetadata({
    category: 'team',
    fileName: 'IMG_4821.HEIC',
    mimeType: '',
    sizeBytes: 3 * 1024 * 1024,
  });
  assert.equal(heicCheck.ok, true);
  assert.equal(heicCheck.resolvedMimeType, 'image/heic');

  const octetJpg = onboardingAuth.validateUploadMetadata({
    category: 'location',
    fileName: 'Praxis-Empfang.JPG',
    mimeType: 'application/octet-stream',
    sizeBytes: 2 * 1024 * 1024,
  });
  assert.equal(octetJpg.ok, true);
  assert.equal(octetJpg.resolvedMimeType, 'image/jpeg');
});

test('Upload URL endpoint rejects invalid token and non-JSON content-type', async () => {
  const headers = {
    host: '127.0.0.1:5173',
    origin: 'http://127.0.0.1:5173',
    'content-type': 'application/json',
    'sec-fetch-site': 'same-origin',
  };

  const wrongCt = await uploadRoute.handleOnboardingUploadUrl({
    headers: { ...headers, 'content-type': 'text/plain' },
    body: {},
    remoteAddress: '198.51.100.1',
  });
  assert.equal(wrongCt.status, 415);

  const badToken = await uploadRoute.handleOnboardingUploadUrl({
    headers,
    body: { action: 'verify', slug: 'muster-bau', token: 'wrongtokenwrongtokenwrongtoken12' },
    remoteAddress: '198.51.100.2',
  });
  assert.equal(badToken.status, 403);

  const validToken = onboardingAuth.signOnboardingToken('muster-bau', TEST_SECRET);
  const okVerify = await uploadRoute.handleOnboardingUploadUrl({
    headers,
    body: { action: 'verify', slug: 'muster-bau', token: validToken },
    remoteAddress: '198.51.100.3',
  });
  assert.equal(okVerify.status, 200);
  assert.equal(okVerify.payload.valid, true);
  assert.ok(okVerify.setCookie?.includes(`${onboardingAuth.ONBOARDING_SESSION_COOKIE}=${validToken}`));
  assert.ok(okVerify.setCookie?.includes('HttpOnly'));
  assert.ok(okVerify.setCookie?.includes('SameSite=Strict'));

  // Cookie-authenticated verify works without resending token in body
  const cookieVerify = await uploadRoute.handleOnboardingUploadUrl({
    headers: {
      ...headers,
      cookie: `${onboardingAuth.ONBOARDING_SESSION_COOKIE}=${validToken}`,
    },
    body: { action: 'verify', slug: 'muster-bau' },
    remoteAddress: '198.51.100.5',
  });
  assert.equal(cookieVerify.status, 200);
  assert.equal(cookieVerify.payload.valid, true);

  const expiredToken = onboardingAuth.signOnboardingToken('muster-bau', TEST_SECRET, {
    nowMs: Date.now() - 15 * 24 * 60 * 60 * 1000,
  });
  const expiredVerify = await uploadRoute.handleOnboardingUploadUrl({
    headers,
    body: { action: 'verify', slug: 'muster-bau', token: expiredToken },
    remoteAddress: '198.51.100.4',
  });
  assert.equal(expiredVerify.status, 403);
  assert.equal(expiredVerify.payload.reason, 'expired');
});

test('Onboarding submit enforces cross-client path isolation, rights confirmation, and allowlist', async () => {
  const token = onboardingAuth.signOnboardingToken('muster-bau', TEST_SECRET);
  const headers = {
    host: '127.0.0.1:5173',
    origin: 'http://127.0.0.1:5173',
    'content-type': 'application/json',
    'sec-fetch-site': 'same-origin',
  };

  const baseBody = {
    slug: 'muster-bau',
    token,
    lang: 'de',
    primaryMarket: 'at',
    targetMarkets: ['at', 'de'],
    b2cOrB2b: 'b2b',
    companyName: 'Muster Bau GmbH',
    street: 'Hauptstraße 12',
    postalCode: '1010',
    city: 'Wien',
    country: 'Österreich',
    email: 'office@musterbau.at',
    uidOrVat: 'ATU12345678',
  };

  // Reject unexpected mass-assignment key
  const massAssign = await submitRoute.handleOnboardingSubmit({
    headers,
    body: { ...baseBody, isAdmin: true },
    remoteAddress: '198.51.100.10',
  });
  assert.equal(massAssign.status, 400);

  // Reject cross-client storage path
  const crossClient = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      ...baseBody,
      mediaRightsConfirmed: true,
      uploadedAssets: [
        {
          category: 'logo',
          bucket: 'veltor-onboarding-assets',
          objectPath: 'other-client/logo/123-logo.png',
          originalName: 'logo.png',
          mimeType: 'image/png',
          sizeBytes: 2048,
        },
      ],
    },
    remoteAddress: '198.51.100.11',
  });
  assert.equal(crossClient.status, 400);

  // Reject missing mediaRightsConfirmed when asset is attached
  const missingRights = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      ...baseBody,
      mediaRightsConfirmed: false,
      uploadedAssets: [
        {
          category: 'logo',
          bucket: 'veltor-onboarding-assets',
          objectPath: 'muster-bau/logo/123-logo.png',
          originalName: 'logo.png',
          mimeType: 'image/png',
          sizeBytes: 2048,
        },
      ],
    },
    remoteAddress: '198.51.100.12',
  });
  assert.equal(missingRights.status, 400);

  // Reject missing mediaRightsConfirmed when externalMediaUrl is provided even if noMediaYet=true
  const missingRightsCloudLink = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      ...baseBody,
      noMediaYet: true,
      externalMediaUrl: 'https://drive.google.com/drive/folders/example123',
      mediaRightsConfirmed: false,
    },
    remoteAddress: '198.51.100.13',
  });
  assert.equal(missingRightsCloudLink.status, 400);

  // Allow submit WITHOUT mediaRightsConfirmed when noMediaYet=true and zero files/cloud-link
  const noMediaAllowed = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      ...baseBody,
      noMediaYet: true,
      mediaRightsConfirmed: false,
    },
    remoteAddress: '198.51.100.15',
  });
  assert.equal(noMediaAllowed.status, 201);
  assert.equal(noMediaAllowed.payload.ok, true);

  // Append-media mode enforces valid refId, media presence, rights confirmation, and succeeds with cookie auth
  const badRefAppend = await submitRoute.handleOnboardingSubmit({
    headers: {
      ...headers,
      cookie: `${onboardingAuth.ONBOARDING_SESSION_COOKIE}=${token}`,
    },
    body: {
      action: 'append-media',
      slug: 'muster-bau',
      referenceId: 'INVALID',
      mediaRightsConfirmed: true,
      externalMediaUrl: 'https://drive.google.com/drive/folders/example123',
    },
    remoteAddress: '198.51.100.16',
  });
  assert.equal(badRefAppend.status, 400);

  const okAppend = await submitRoute.handleOnboardingSubmit({
    headers: {
      ...headers,
      cookie: `${onboardingAuth.ONBOARDING_SESSION_COOKIE}=${token}`,
    },
    body: {
      action: 'append-media',
      slug: 'muster-bau',
      referenceId: String(noMediaAllowed.payload.referenceId),
      mediaRightsConfirmed: true,
      uploadedAssets: [
        {
          category: 'logo',
          bucket: 'veltor-onboarding-assets',
          objectPath: 'muster-bau/logo/999-logo.png',
          originalName: 'logo.png',
          mimeType: 'image/png',
          sizeBytes: 2048,
        },
      ],
    },
    remoteAddress: '198.51.100.17',
  });
  assert.equal(okAppend.status, 200);
  assert.equal(okAppend.payload.appended, true);
  assert.equal(okAppend.payload.addedCount, 1);

  // Reject expired 14-day invite token on submit
  const expiredSubmitToken = onboardingAuth.signOnboardingToken('muster-bau', TEST_SECRET, {
    nowMs: Date.now() - 15 * 24 * 60 * 60 * 1000,
  });
  const expiredSubmit = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      ...baseBody,
      token: expiredSubmitToken,
      mediaRightsConfirmed: true,
    },
    remoteAddress: '198.51.100.14',
  });
  assert.equal(expiredSubmit.status, 403);
  assert.equal(expiredSubmit.payload.reason, 'expired');
});

test('company-facts.json builder outputs legal-precheck v1.3.0 schema without inventing missing values', () => {
  const facts = onboardingAuth.buildLegalPrecheckCompanyFacts({
    primaryMarket: 'at',
    targetMarkets: ['at', 'de'],
    lang: 'de',
    websiteLanguages: 'Deutsch',
    b2cOrB2b: 'b2b',
    companyName: 'Muster Bau GmbH',
    tradeName: '',
    legalForm: 'GmbH',
    ownerOrRepresentative: 'Thomas Muster',
    street: 'Hauptstraße 12',
    postalCode: '1010',
    city: 'Wien',
    country: 'Österreich',
    email: 'office@musterbau.at',
    billingEmail: '',
    phone: '+43 1 555 0100',
    whatsapp: '',
    websiteUrl: 'https://www.musterbau.at',
    uidOrVat: 'ATU12345678',
    economicId: '',
    registerType: 'Firmenbuch',
    registerNumber: 'FN 123456 a',
    registerCourtOrPlace: 'Handelsgericht Wien',
    chamberOrAuthority: 'WKO Wien',
    businessPurpose: 'Planung & Bauausführung',
    professionTitleAndLaw: 'Baumeister',
    liabilityInsurance: 'Wiener Städtische, 5 Mio. EUR',
    dpoAppointed: 'no',
    dpoContact: '',
    euOrUkRepresentative: '',
    hostingProvider: 'Vercel',
    existingTools: 'Cal.com, Resend',
    outreachPlanned: 'no',
    specialDataCategories: '',
  });

  const unternehmen = facts.unternehmen;
  assert.equal(unternehmen.name, 'Muster Bau GmbH');
  assert.equal(unternehmen.uid, 'ATU12345678');
  assert.equal(unternehmen.firmenbuchnummer, 'FN 123456 a');
  assert.equal(unternehmen.unternehmensgegenstand, 'Planung & Bauausführung');
  assert.equal(unternehmen.adresse.plz, '1010');
  assert.ok(String(unternehmen.wirtschafts_idnr).startsWith('[PLACEHOLDER:'));
});

test('Postal code and city validation enforces strict country rules while allowing unlisted valid towns', async () => {
  // Country resolution isolates directory strictly per country
  assert.equal(onboardingOptions.resolveDirectoryMarket('Deutschland', 'at'), 'de');
  assert.equal(onboardingOptions.resolveDirectoryMarket('Liechtenstein', 'at'), null);

  // Valid unlisted postal codes are allowed
  assert.equal(onboardingOptions.validatePostalCode('2460', 'at', true).valid, true);
  assert.equal(onboardingOptions.validatePostalCode('82467', 'de', true).valid, true);
  assert.equal(onboardingOptions.validatePostalCode('D02 AF30', 'ie', false).valid, true);
  assert.equal(onboardingOptions.validatePostalCode('SW1A 1AA', 'uk', false).valid, true);

  // Invalid postal codes are rejected
  assert.equal(onboardingOptions.validatePostalCode('12345', 'at', true).valid, false);
  assert.equal(onboardingOptions.validatePostalCode('0000', 'at', true).valid, false);
  assert.equal(onboardingOptions.validatePostalCode('1010', 'de', true).valid, false);
  assert.equal(onboardingOptions.validatePostalCode('12345', 'ie', false).valid, false);

  // City validation rejects digits & gibberish, accepts real town names with dots/hyphens/umlauts
  assert.equal(onboardingOptions.validateCityName('St. Pölten', true).valid, true);
  assert.equal(onboardingOptions.validateCityName('Biel/Bienne', true).valid, true);
  assert.equal(onboardingOptions.validateCityName('Wien123', true).valid, false);
  assert.equal(onboardingOptions.validateCityName('asdfg', true).valid, false);
  assert.equal(onboardingOptions.validateCityName('sdfgh', true).valid, false);
  assert.equal(onboardingOptions.validateCityName('aaaa', true).valid, false);
  assert.equal(onboardingOptions.validateCityName('Innsbruck', true).valid, true);

  // Typo detection works strictly within selected market
  assert.equal(onboardingOptions.findCityTypoSuggestion('Wein', 'at')?.city, 'Wien');
  assert.equal(onboardingOptions.findCityTypoSuggestion('Münchn', 'de')?.city, 'München');
  assert.equal(onboardingOptions.findCityTypoSuggestion('Wein', 'de'), undefined);

  // Server endpoint rejects invalid PLZ or numeric city name
  const token = onboardingAuth.signOnboardingToken('muster-bau', TEST_SECRET);
  const headers = {
    host: '127.0.0.1:5173',
    origin: 'http://127.0.0.1:5173',
    'content-type': 'application/json',
    'sec-fetch-site': 'same-origin',
  };

  const badPlz = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      slug: 'muster-bau',
      token,
      lang: 'de',
      primaryMarket: 'at',
      companyName: 'Muster Bau GmbH',
      street: 'Hauptstraße 12',
      postalCode: '12345',
      city: 'Wien',
      country: 'Österreich',
      email: 'office@musterbau.at',
    },
    remoteAddress: '198.51.100.30',
  });
  assert.equal(badPlz.status, 400);

  const badCity = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      slug: 'muster-bau',
      token,
      lang: 'de',
      primaryMarket: 'at',
      companyName: 'Muster Bau GmbH',
      street: 'Hauptstraße 12',
      postalCode: '2460',
      city: 'Bruck123',
      country: 'Österreich',
      email: 'office@musterbau.at',
    },
    remoteAddress: '198.51.100.31',
  });
  assert.equal(badCity.status, 400);
});

test('Opening hours prevent duplicates/overlaps and filter selects to only remaining free times', () => {
  const existing = 'Mo–Fr 08:00–12:00 Uhr';
  const occupied = onboardingOptions.parseOpeningHoursSlots(existing);
  assert.equal(occupied.length, 1);

  // Exact duplicate and overlapping range on same or subset day are blocked
  assert.deepEqual(
    onboardingOptions.canAppendOpeningHoursSlot(existing, 'Mo–Fr', '08:00', '12:00'),
    { ok: false, reason: 'duplicate' }
  );
  assert.deepEqual(
    onboardingOptions.canAppendOpeningHoursSlot(existing, 'Fr', '10:00', '15:00'),
    { ok: false, reason: 'overlap' }
  );

  // Non-overlapping afternoon slot on same day (e.g. after lunch break) IS allowed
  assert.deepEqual(
    onboardingOptions.canAppendOpeningHoursSlot(existing, 'Mo–Fr', '13:00', '17:00'),
    { ok: true }
  );

  // Available start times for Friday exclude 08:00..11:30, keep 06:00..07:30 and 12:00..21:30
  const frStarts = onboardingOptions.getAvailableStartTimes('Fr', occupied);
  assert.equal(frStarts.includes('08:00'), false);
  assert.equal(frStarts.includes('10:00'), false);
  assert.equal(frStarts.includes('11:30'), false);
  assert.equal(frStarts.includes('07:00'), true);
  assert.equal(frStarts.includes('12:00'), true);
  assert.equal(frStarts.includes('13:00'), true);

  // End times when starting at 06:00 on Friday cannot cross into 08:00..12:00
  const frEarlyEnds = onboardingOptions.getAvailableEndTimes('Fr', '06:00', occupied);
  assert.equal(frEarlyEnds.includes('08:00'), true);
  assert.equal(frEarlyEnds.includes('08:30'), false);
  assert.equal(frEarlyEnds.includes('14:00'), false);

  // Saturday is completely free -> all normal start times available
  const saStarts = onboardingOptions.getAvailableStartTimes('Sa', occupied);
  assert.equal(saStarts.includes('08:00'), true);
  assert.equal(saStarts.includes('10:00'), true);

  // Full day occupied (06:00-22:00) leaves zero available slots
  const fullDay = onboardingOptions.parseOpeningHoursSlots('Mo–Fr 06:00–22:00 Uhr');
  assert.equal(onboardingOptions.getAvailableStartTimes('Mo–Fr', fullDay).length, 0);
  assert.equal(onboardingOptions.getAvailableStartTimes('Mi', fullDay).length, 0);
  assert.ok(onboardingOptions.getAvailableStartTimes('Sa', fullDay).length > 0);

  // English AM/PM preset parsing also blocks already-taken hours
  const enOccupied = onboardingOptions.parseOpeningHoursSlots('Mon-Fri 8:00 AM - 5:00 PM');
  const enFriStarts = onboardingOptions.getAvailableStartTimes('Fri', enOccupied);
  assert.equal(enFriStarts.includes('09:00'), false);
  assert.equal(enFriStarts.includes('17:00'), true);
});

test('Onboarding summary PDF generator outputs valid multi-section PDF 1.4 with WinAnsi umlauts', () => {
  const bytes = onboardingPdf.generateOnboardingSummaryPdf({
    lang: 'de',
    referenceId: 'OB-2026-E00DE85D',
    companyName: 'Muster Bau GmbH',
    submittedAt: '31.12.2026',
    sections: [
      {
        title: '1. Unternehmen & Recht',
        entries: [
          { label: 'Firmenname', value: 'Muster Bau GmbH' },
          { label: 'Anschrift', value: 'Hauptstraße 12, 1010 Wien, Österreich' },
          { label: 'Honorar / Hinweis', value: 'Fixpreis ab 4.900 € (§ 5 ECG)' },
        ],
      },
      {
        title: '5. Hochgeladene Dateien',
        entries: [
          { label: 'Dateien', value: '- logo.png (Logo, 240 KB)\n- team.jpg (Team-Foto, 1.4 MB)' },
        ],
      },
    ],
  });

  assert.ok(bytes instanceof Uint8Array);
  const text = Buffer.from(bytes).toString('latin1');
  assert.ok(text.startsWith('%PDF-1.4\n'));
  assert.ok(text.includes('/WinAnsiEncoding'));
  assert.ok(text.includes('OB-2026-E00DE85D'));
  assert.ok(text.includes('Muster Bau GmbH'));
  assert.ok(text.includes('xref\n'));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
});

test('Cookie-only submit, clientEmailSent flag, and Step 3 optional build fields work end-to-end', async () => {
  const token = onboardingAuth.signOnboardingToken('cookie-client', TEST_SECRET);
  const headers = {
    host: '127.0.0.1:5173',
    origin: 'http://127.0.0.1:5173',
    'content-type': 'application/json',
    'sec-fetch-site': 'same-origin',
    cookie: `${onboardingAuth.ONBOARDING_SESSION_COOKIE}=${token}`,
  };

  // Without RESEND_API_KEY -> clientEmailSent must be false
  const prevResend = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    const res = await submitRoute.handleOnboardingSubmit({
      headers,
      body: {
        slug: 'cookie-client',
        lang: 'de',
        primaryMarket: 'at',
        companyName: 'Cookie Test GmbH',
        street: 'Ringstraße 5',
        postalCode: '1010',
        city: 'Wien',
        country: 'Österreich',
        email: 'office@cookietest.at',
        domainAndDnsAccess: 'Cloudflare DNS vorhanden',
        googleBusinessProfileUrl: 'https://maps.google.com/?cid=12345',
        targetKeywordsAndCompetitors: 'Solar Wien | konkurrent.at',
        noMediaYet: true,
        mediaRightsConfirmed: false,
      },
      remoteAddress: '198.51.100.41',
    });
    assert.equal(res.status, 201);
    assert.equal(res.payload.ok, true);
    assert.equal(res.payload.clientEmailSent, false);
    assert.equal(res.payload.websiteBrief.domainAndDnsAccess, 'Cloudflare DNS vorhanden');
    assert.equal(res.payload.websiteBrief.googleBusinessProfileUrl, 'https://maps.google.com/?cid=12345');
    assert.equal(res.payload.websiteBrief.targetKeywordsAndCompetitors, 'Solar Wien | konkurrent.at');
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
  }
});

test('append-media enforces rights, 404 on unknown ref, merge+cap without silent drop, and idempotency', async () => {
  const token = onboardingAuth.signOnboardingToken('append-client', TEST_SECRET);
  const headers = {
    host: '127.0.0.1:5173',
    origin: 'http://127.0.0.1:5173',
    'content-type': 'application/json',
    'sec-fetch-site': 'same-origin',
    cookie: `${onboardingAuth.ONBOARDING_SESSION_COOKIE}=${token}`,
  };

  // Missing mediaRightsConfirmed -> 400
  const noRights = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      action: 'append-media',
      slug: 'append-client',
      referenceId: 'OB-2027-ABCDEF12',
      mediaRightsConfirmed: false,
      externalMediaUrl: 'https://drive.google.com/drive/folders/test',
    },
    remoteAddress: '198.51.100.60',
  });
  assert.equal(noRights.status, 400);

  // Empty media -> 400
  const noMedia = await submitRoute.handleOnboardingSubmit({
    headers,
    body: {
      action: 'append-media',
      slug: 'append-client',
      referenceId: 'OB-2027-ABCDEF12',
      mediaRightsConfirmed: true,
    },
    remoteAddress: '198.51.100.61',
  });
  assert.equal(noMedia.status, 400);

  // Mock Supabase + public DNS to verify 404, PATCH merge, cap overflow (400), and idempotency
  const prevUrl = process.env.SUPABASE_URL;
  const prevKey = process.env.SUPABASE_SECRET_KEY;
  const origFetch = globalThis.fetch;

  let storedAssets = Array.from({ length: 49 }, (_, i) => ({
    category: 'team',
    bucket: 'veltor-onboarding-assets',
    objectPath: `append-client/team/existing-${i}.jpg`,
    originalName: `existing-${i}.jpg`,
    mimeType: 'image/jpeg',
    sizeBytes: 1024,
  }));
  let patchCount = 0;

  process.env.SUPABASE_URL = 'https://mock-project.supabase.co';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_mock_key_1234567890abcdef';
  securityLib.setDnsLookupForTesting(async () => [{ address: '198.51.100.200', family: 4 }]);
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    const method = (init?.method || 'GET').toUpperCase();
    if (u.includes('OB-2027-00000000') && method === 'GET') {
      return new Response(JSON.stringify([]), { status: 200 });
    }
    if (u.includes('OB-2027-ABCDEF12') && method === 'GET') {
      return new Response(
        JSON.stringify([
          {
            reference_id: 'OB-2027-ABCDEF12',
            uploaded_assets: storedAssets,
            external_media_url: '',
          },
        ]),
        { status: 200 }
      );
    }
    if (u.includes('OB-2027-ABCDEF12') && method === 'PATCH') {
      patchCount += 1;
      const body = JSON.parse(String(init?.body || '{}'));
      storedAssets = body.uploaded_assets;
      return new Response(null, { status: 204 });
    }
    return new Response(JSON.stringify({}), { status: 200 });
  };

  try {
    // Unknown reference / foreign slug -> 404
    const notFound = await submitRoute.handleOnboardingSubmit({
      headers,
      body: {
        action: 'append-media',
        slug: 'append-client',
        referenceId: 'OB-2027-00000000',
        mediaRightsConfirmed: true,
        externalMediaUrl: 'https://drive.google.com/drive/folders/test',
      },
      remoteAddress: '198.51.100.62',
    });
    assert.equal(notFound.status, 404);

    // 49 existing + 2 new = 51 > 50 cap -> explicit 400 (must NOT silently drop)
    const capOverflow = await submitRoute.handleOnboardingSubmit({
      headers,
      body: {
        action: 'append-media',
        slug: 'append-client',
        referenceId: 'OB-2027-ABCDEF12',
        mediaRightsConfirmed: true,
        uploadedAssets: [
          {
            category: 'logo',
            bucket: 'veltor-onboarding-assets',
            objectPath: 'append-client/logo/new-1.png',
            originalName: 'new-1.png',
            mimeType: 'image/png',
            sizeBytes: 2048,
          },
          {
            category: 'logo',
            bucket: 'veltor-onboarding-assets',
            objectPath: 'append-client/logo/new-2.png',
            originalName: 'new-2.png',
            mimeType: 'image/png',
            sizeBytes: 2048,
          },
        ],
      },
      remoteAddress: '198.51.100.63',
    });
    assert.equal(capOverflow.status, 400);
    assert.equal(patchCount, 0);

    // 49 existing + 1 new = 50 -> succeeds, PATCH called once, idempotent replay skips second PATCH
    const idemHeaders = { ...headers, 'x-idempotency-key': 'append_idem_key_1234567890' };
    const appendBody = {
      action: 'append-media',
      slug: 'append-client',
      referenceId: 'OB-2027-ABCDEF12',
      mediaRightsConfirmed: true,
      uploadedAssets: [
        {
          category: 'logo',
          bucket: 'veltor-onboarding-assets',
          objectPath: 'append-client/logo/final-50.png',
          originalName: 'final-50.png',
          mimeType: 'image/png',
          sizeBytes: 2048,
        },
      ],
    };

    const okMerge = await submitRoute.handleOnboardingSubmit({
      headers: idemHeaders,
      body: appendBody,
      remoteAddress: '198.51.100.64',
    });
    assert.equal(okMerge.status, 200);
    assert.equal(okMerge.payload.addedCount, 1);
    assert.equal(okMerge.payload.totalAssetCount, 50);
    assert.equal(patchCount, 1);

    const dupMerge = await submitRoute.handleOnboardingSubmit({
      headers: idemHeaders,
      body: appendBody,
      remoteAddress: '198.51.100.65',
    });
    assert.equal(dupMerge.status, 200);
    assert.equal(dupMerge.payload.duplicate, true);
    assert.equal(patchCount, 1);
  } finally {
    globalThis.fetch = origFetch;
    securityLib.setDnsLookupForTesting(null);
    if (prevUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = prevUrl;
    if (prevKey === undefined) delete process.env.SUPABASE_SECRET_KEY;
    else process.env.SUPABASE_SECRET_KEY = prevKey;
  }
});
