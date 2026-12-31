#!/usr/bin/env node
/**
 * Erzeugt einen zeitlich begrenzten (Standard: 5 Tage) privaten Zugangslink
 * für den VELTOR Firmennamen-Generator (/namen) ohne Datenbank.
 *
 * Nutzung:
 *   npm run naming:link
 *   npm run naming:link -- --client="Muster GmbH"
 *   npm run naming:link -- --days=5 --client="Muster GmbH"
 */

import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_TTL_DAYS = 5;
const HMAC_DOMAIN_PREFIX = 'veltor:naming:v1:';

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

function parseArgs(argv) {
  let days = DEFAULT_TTL_DAYS;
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
    } else if (arg.startsWith('--client=')) {
      readingClient = true;
      const first = arg.slice('--client='.length).trim();
      if (first) clientParts.push(first);
    } else if (readingClient && !arg.startsWith('--')) {
      clientParts.push(arg.trim());
    }
  }
  return { days, client: clientParts.join(' ').trim().slice(0, 80) };
}

const dotEnv = loadDotEnv(path.resolve(process.cwd(), '.env'));
const secret = (
  process.env.NAMING_LINK_SECRET ||
  dotEnv.NAMING_LINK_SECRET ||
  process.env.LINK_SECRET ||
  dotEnv.LINK_SECRET ||
  process.env.ONBOARDING_TOKEN_SECRET ||
  dotEnv.ONBOARDING_TOKEN_SECRET ||
  process.env.CONSENT_SIGNING_SECRET ||
  dotEnv.CONSENT_SIGNING_SECRET ||
  process.env.WEBHOOK_SIGNING_SECRET ||
  dotEnv.WEBHOOK_SIGNING_SECRET ||
  ''
).trim();

if (secret.length < 32) {
  console.error(
    'Fehler: Kein Secret (NAMING_LINK_SECRET / ONBOARDING_TOKEN_SECRET, mind. 32 Zeichen) in .env gefunden.'
  );
  process.exit(1);
}

const siteUrl = (
  process.env.PUBLIC_SITE_URL ||
  dotEnv.PUBLIC_SITE_URL ||
  'https://www.veltorcore.com'
).replace(/\/+$/, '');

const { days, client } = parseArgs(process.argv.slice(2));
const expSec = Math.floor(Date.now() / 1000) + days * 24 * 60 * 60;
const sigHex = createHmac('sha256', secret)
  .update(`${HMAC_DOMAIN_PREFIX}${expSec}`, 'utf8')
  .digest('hex');

const token = `${expSec}.${sigHex}`;
const fragment = client ? `#client=${encodeURIComponent(client)}` : '';
const url = `${siteUrl}/namen?token=${token}${fragment}`;

console.log(`\nVELTOR Firmennamen-Generator Link (${days} Tage gültig):\n`);
console.log(`  ${url}\n`);
console.log(`Gültig bis (UTC): ${new Date(expSec * 1000).toISOString()}`);
if (client) {
  console.log(`Kunden-Anzeige:   ${client} (nur im URL-Fragment, nicht signaturrelevant)`);
}
console.log('');
