#!/usr/bin/env node
/**
 * Generate a cryptographically signed, ready-to-send VELTOR Client Onboarding URL.
 *
 * Usage:
 *   npm run onboarding:link -- <client-slug> [de|en]
 *
 * Example:
 *   npm run onboarding:link -- muster-bau-gmbh de
 *
 * Reads ONBOARDING_TOKEN_SECRET (or CONSENT_SIGNING_SECRET / WEBHOOK_SIGNING_SECRET)
 * from environment or local .env file.
 */

import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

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

const rawSlug = process.argv[2] || '';
const rawLang = (process.argv[3] || '').toLowerCase();

const slug = rawSlug
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9-]/g, '')
  .replace(/-{2,}/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 64);

if (!slug || slug.length < 2) {
  console.error('Usage: npm run onboarding:link -- <client-slug> [de|en]');
  console.error('Example: npm run onboarding:link -- muster-bau-gmbh de');
  process.exit(1);
}

const dotEnv = loadDotEnv(path.resolve(process.cwd(), '.env'));
const secret = (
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
    'Error: ONBOARDING_TOKEN_SECRET (min. 32 chars) not found in env or .env.'
  );
  console.error('Generate one with: openssl rand -hex 32');
  process.exit(1);
}

const DEFAULT_TTL_DAYS = 14;
const siteUrl = (
  process.env.PUBLIC_SITE_URL ||
  dotEnv.PUBLIC_SITE_URL ||
  'https://www.veltorcore.com'
).replace(/\/+$/, '');

const expSeconds = Math.floor(Date.now() / 1000) + DEFAULT_TTL_DAYS * 24 * 60 * 60;
const sig = createHmac('sha256', secret)
  .update(`veltor:onboarding:v2:${slug}:${expSeconds}`, 'utf8')
  .digest('base64url')
  .slice(0, 32);
const token = `${expSeconds}.${sig}`;
const expiresAtIso = new Date(expSeconds * 1000).toISOString();

const langParam = rawLang === 'de' || rawLang === 'en' ? `&lang=${rawLang}` : '';
const url = `${siteUrl}/onboarding/${slug}?k=${token}${langParam}`;

console.log('\nVELTOR Client Onboarding Link (valid for 14 days):\n');
console.log(`  ${url}\n`);
console.log(`Slug:       ${slug}`);
console.log(`Token:      ${token}`);
console.log(`Expires at: ${expiresAtIso} (${DEFAULT_TTL_DAYS} days)\n`);
