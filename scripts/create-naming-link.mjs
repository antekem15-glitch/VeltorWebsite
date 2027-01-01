#!/usr/bin/env node
/**
 * Erzeugt einen zeitlich begrenzten (Standard: 5 Tage) privaten Zugangslink
 * für den VELTOR Firmennamen-Generator (/namen) ohne Datenbank.
 *
 * Nutzung:
 *   npm run naming:link
 *   npm run naming:link -- --client="Muster GmbH"
 *   npm run naming:link -- --days=14 --client="Muster GmbH" --market=dach
 *   npm run naming:link -- --days=14 --client="Apex Solar" --market=ie --onboarding-slug=apex-solar
 *   npm run naming:link -- --client="Muster GmbH" --onboarding="/onboarding/muster?k=..."
 */

import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_TTL_DAYS = 5;
const DEFAULT_ONBOARDING_TTL_DAYS = 14;
const HMAC_DOMAIN_PREFIX = 'veltor:naming:v1:';
const ALLOWED_MARKETS = new Set(['dach', 'ie', 'uk', 'us']);

function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function normalizeSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function parseArgs(argv) {
  let days = DEFAULT_TTL_DAYS;
  let market = '';
  let onboarding = '';
  let onboardingSlug = '';
  const clientParts = [];
  let readingClient = false;

  for (const arg of argv) {
    if (arg.startsWith('--days=')) {
      readingClient = false;
      const parsed = Number(arg.slice('--days='.length));
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 90) {
        console.error('Fehler: --days muss eine ganze Zahl zwischen 1 und 90 sein.');
        process.exit(1);
      }
      days = parsed;
    } else if (arg.startsWith('--market=')) {
      readingClient = false;
      const m = arg.slice('--market='.length).trim().toLowerCase();
      if (!ALLOWED_MARKETS.has(m)) {
        console.error('Fehler: --market muss dach, ie, uk oder us sein.');
        process.exit(1);
      }
      market = m;
    } else if (arg.startsWith('--onboarding=')) {
      readingClient = false;
      const val = arg.slice('--onboarding='.length).trim();
      if (val && !val.startsWith('/onboarding/')) {
        console.error('Fehler: --onboarding muss ein relativer Pfad beginnend mit /onboarding/ sein.');
        process.exit(1);
      }
      onboarding = val;
    } else if (arg.startsWith('--onboarding-slug=')) {
      readingClient = false;
      onboardingSlug = normalizeSlug(arg.slice('--onboarding-slug='.length));
      if (onboardingSlug.length < 2) {
        console.error('Fehler: --onboarding-slug muss mindestens 2 gültige Zeichen enthalten.');
        process.exit(1);
      }
    } else if (arg.startsWith('--client=')) {
      readingClient = true;
      const first = arg.slice('--client='.length).trim();
      if (first) clientParts.push(first);
    } else if (readingClient && !arg.startsWith('--')) {
      clientParts.push(arg.trim());
    }
  }
  return {
    days,
    market,
    onboarding,
    onboardingSlug,
    client: clientParts.join(' ').trim().slice(0, 80),
  };
}

const dotEnv = loadDotEnv(path.resolve(process.cwd(), '.env'));
const dedicatedSecret = (
  process.env.NAMING_LINK_SECRET ||
  dotEnv.NAMING_LINK_SECRET ||
  ''
).trim();
const onboardingSecret = (
  process.env.ONBOARDING_TOKEN_SECRET ||
  dotEnv.ONBOARDING_TOKEN_SECRET ||
  process.env.CONSENT_SIGNING_SECRET ||
  dotEnv.CONSENT_SIGNING_SECRET ||
  process.env.WEBHOOK_SIGNING_SECRET ||
  dotEnv.WEBHOOK_SIGNING_SECRET ||
  ''
).trim();
const secret = (
  dedicatedSecret ||
  process.env.LINK_SECRET ||
  dotEnv.LINK_SECRET ||
  onboardingSecret ||
  ''
).trim();

if (secret.length < 32) {
  console.error(
    'Fehler: Kein Secret (NAMING_LINK_SECRET empfohlen, mind. 32 Zeichen) in .env gefunden.'
  );
  process.exit(1);
}

if (dedicatedSecret.length < 32) {
  console.error(
    'Hinweis: Fallback-Secret aktiv. Empfohlen: eigenes NAMING_LINK_SECRET (openssl rand -hex 32) in .env setzen.'
  );
}

const siteUrl = (
  process.env.PUBLIC_SITE_URL ||
  dotEnv.PUBLIC_SITE_URL ||
  'https://www.veltorcore.com'
).replace(/\/+$/, '');

const { days, market, onboarding, onboardingSlug, client } = parseArgs(process.argv.slice(2));
const expSec = Math.floor(Date.now() / 1000) + days * 24 * 60 * 60;
const sigHex = createHmac('sha256', secret)
  .update(`${HMAC_DOMAIN_PREFIX}${expSec}`, 'utf8')
  .digest('hex');

const token = `${expSec}.${sigHex}`;

let resolvedOnboardingPath = onboarding;
if (!resolvedOnboardingPath && onboardingSlug) {
  if (onboardingSecret.length < 32) {
    console.error('Fehler: Für --onboarding-slug wird ONBOARDING_TOKEN_SECRET (mind. 32 Zeichen) benötigt.');
    process.exit(1);
  }
  const obDays = Math.max(days, DEFAULT_ONBOARDING_TTL_DAYS);
  const obExpSec = Math.floor(Date.now() / 1000) + obDays * 24 * 60 * 60;
  const obSig = createHmac('sha256', onboardingSecret)
    .update(`veltor:onboarding:v2:${onboardingSlug}:${obExpSec}`, 'utf8')
    .digest('base64url')
    .slice(0, 32);
  const langParam = market && market !== 'dach' ? '&lang=en' : '&lang=de';
  resolvedOnboardingPath = `/onboarding/${onboardingSlug}?k=${obExpSec}.${obSig}${langParam}`;
}

const hashParams = new URLSearchParams();
if (client) hashParams.set('client', client);
if (market) hashParams.set('market', market);
if (resolvedOnboardingPath) hashParams.set('onboarding', resolvedOnboardingPath);
const fragment = hashParams.toString() ? `#${hashParams.toString()}` : '';
const url = `${siteUrl}/namen?token=${token}${fragment}`;

console.log(`\nVELTOR Firmennamen-Generator Link (${days} Tage gültig):\n`);
console.log(`  ${url}\n`);
console.log(`Gültig bis (UTC): ${new Date(expSec * 1000).toISOString()}`);
if (client) {
  console.log(`Kunden-Anzeige:   ${client} (nur im URL-Fragment, nicht signaturrelevant)`);
}
if (market) {
  console.log(`Markt-Preset:     ${market.toUpperCase()}`);
}
if (resolvedOnboardingPath) {
  console.log(`Onboarding-Link:  ${resolvedOnboardingPath} (nur im URL-Fragment)`);
}
console.log('');
