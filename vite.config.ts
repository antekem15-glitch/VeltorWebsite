import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface StaticSeoRoute {
  file: string;
  canonical: string;
  lang: string;
  title: string;
  description: string;
}

const STATIC_SEO_ROUTES: readonly StaticSeoRoute[] = [
  {
    file: 'apply.html',
    canonical: 'https://www.veltorcore.com/apply',
    lang: 'de-AT',
    title: 'Kostenloser B2B Website-Check & Paket-Rechner | VELTOR',
    description:
      'Starten Sie den 45-Sekunden Website-Check: Mobile Ladezeit, Ads-Landingpage & Anfrage-Filter prüfen und direkt Festpreis-Empfehlung erhalten.',
  },
  {
    file: 'impressum.html',
    canonical: 'https://www.veltorcore.com/impressum',
    lang: 'de-AT',
    title: 'Impressum & Anbieterkennzeichnung (AT / DE) | VELTOR',
    description:
      'Gesetzliches Impressum von VELTOR (Ante Katic, Wien): Angaben nach § 5 ECG, § 25 MedienG, § 63 GewO, § 14 UGB und § 5 DDG.',
  },
  {
    file: 'legal-notice.html',
    canonical: 'https://www.veltorcore.com/legal-notice',
    lang: 'en',
    title: 'Legal Notice & Operator Disclosures (EN) | VELTOR',
    description:
      'Statutory legal notice and operator disclosures for VELTOR (Ante Katic, Vienna) serving Irish and US B2B clients under EU and Austrian law.',
  },
  {
    file: 'privacy.html',
    canonical: 'https://www.veltorcore.com/privacy',
    lang: 'de-AT',
    title: 'Privacy Policy & Datenschutz-Übersicht | VELTOR',
    description:
      'Übersicht der Datenschutzhinweise von VELTOR für AT/DE (DSGVO), Irland (DPA 2018 & ePrivacy) und USA (CAN-SPAM & B2B-Hinweise).',
  },
  {
    file: 'privacy-dach.html',
    canonical: 'https://www.veltorcore.com/privacy/dach',
    lang: 'de-AT',
    title: 'Datenschutzerklärung AT & DE (EU-DSGVO) | VELTOR',
    description:
      'Datenschutzhinweise von VELTOR nach EU-DSGVO Art. 13 & 14 für AT/DE: Datenkategorien, Rechtsgrundlagen, Cookies, Speicherdauer & Betroffenenrechte.',
  },
  {
    file: 'privacy-ie.html',
    canonical: 'https://www.veltorcore.com/privacy/ie',
    lang: 'en-IE',
    title: 'Privacy Policy Ireland (EU GDPR & DPA 2018) | VELTOR',
    description:
      'Privacy notice for VELTOR under EU GDPR and the Irish Data Protection Act 2018: data categories, cookies, processors, retention, and DPC rights.',
  },
  {
    file: 'privacy-us.html',
    canonical: 'https://www.veltorcore.com/privacy/us',
    lang: 'en-US',
    title: 'Privacy Policy USA (GDPR, CAN-SPAM & B2B) | VELTOR',
    description:
      'Privacy notice for VELTOR covering EU GDPR, US B2B inquiries, CAN-SPAM compliance, CCPA/CPRA assessment, service providers, and your rights.',
  },
  {
    file: 'datenschutz.html',
    canonical: 'https://www.veltorcore.com/datenschutz',
    lang: 'de-AT',
    title: 'Datenschutzhinweise Österreich & Deutschland | VELTOR',
    description:
      'Vollständige DSGVO-Datenschutzinformationen von VELTOR für Besucher und Geschäftskunden in Österreich und Deutschland inklusive Widerspruchsrecht.',
  },
  {
    file: 'privacy-policy.html',
    canonical: 'https://www.veltorcore.com/privacy-policy',
    lang: 'en',
    title: 'Privacy Policy & Data Protection Notice | VELTOR',
    description:
      'International privacy policy for VELTOR detailing EU GDPR lawful bases, cookies, cloud processors, data retention, and data subject rights.',
  },
  {
    file: 'accessibility.html',
    canonical: 'https://www.veltorcore.com/accessibility',
    lang: 'de-AT',
    title: 'Erklärung zur Barrierefreiheit (WCAG 2.2) | VELTOR',
    description:
      'Barrierefreiheitserklärung von VELTOR gemäß EAA, BaFG, BFSG und WCAG 2.2 AA: umgesetzte Maßnahmen, bekannte Grenzen und Kontakt für Feedback.',
  },
];

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderStaticRouteHtml(baseHtml: string, route: StaticSeoRoute): string {
  const safeTitle = escapeHtmlAttr(route.title);
  const safeDesc = escapeHtmlAttr(route.description);
  const safeCanonical = escapeHtmlAttr(route.canonical);
  return baseHtml
    .replace(/<html\s+lang="[^"]*"/i, `<html lang="${escapeHtmlAttr(route.lang)}"`)
    .replace(/<title>[^<]*<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}">`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}">`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}">`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}">`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}">`
    );
}

const NOT_FOUND_TITLE = 'Seite nicht gefunden (404) | VELTOR';
const NOT_FOUND_DESCRIPTION =
  'Die aufgerufene Seite wurde nicht gefunden. Zurück zur Startseite von VELTOR.';

function renderNotFoundHtml(baseHtml: string): string {
  const title = escapeHtmlAttr(NOT_FOUND_TITLE);
  const description = escapeHtmlAttr(NOT_FOUND_DESCRIPTION);
  const html = baseHtml
    .replace(/<html\s+lang="[^"]*"/i, '<html lang="de-AT"')
    .replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${description}">`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      '<meta name="robots" content="noindex, follow">'
    )
    .replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '')
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${title}">`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${description}">`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      '<meta property="og:url" content="https://www.veltorcore.com/">'
    );

  const rootStart = html.indexOf('<div id="root">');
  const scriptStart =
    rootStart >= 0 ? html.indexOf('<script type="module"', rootStart) : -1;
  if (rootStart < 0 || scriptStart < 0) return html;

  const fallback = `
      <div class="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-basalt text-chalk">
        <main id="main-content" class="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div class="shadow-plaque-plate w-full max-w-xl border border-brass/55 bg-basalt-plaque p-6 sm:p-10">
            <p class="font-mono-num text-xs font-semibold uppercase tracking-[0.12em] text-brass">Fehler 404 · Seite nicht gefunden</p>
            <h1 class="mt-3 text-3xl font-extrabold tracking-tight text-chalk sm:text-4xl">Diese Seite existiert nicht.</h1>
            <p class="mt-4 text-sm leading-relaxed text-chalk-muted">Die aufgerufene Adresse ist ungültig oder wurde verschoben. Nutzen Sie die Startseite oder kontaktieren Sie uns direkt.</p>
            <div class="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a href="/" class="inline-flex min-h-[48px] items-center justify-center bg-brass px-6 text-sm font-extrabold text-basalt">Zur Startseite</a>
              <a href="mailto:info@veltorweb.com" class="inline-flex min-h-[48px] items-center justify-center border border-chalk-dim/55 px-6 text-sm font-bold text-chalk">info@veltorweb.com</a>
            </div>
            <p class="mt-5 text-xs leading-relaxed text-chalk-dim">Oder direkt weiter zu <a href="/#packages" class="inline-flex min-h-[24px] items-center font-semibold text-brass underline">Pakete &amp; Preise</a>.</p>
          </div>
        </main>
      </div>
    `;

  return `${html.slice(0, rootStart)}<div id="root">${fallback}</div>\n    ${html.slice(scriptStart)}`;
}

/**
 * Generates an instant-paint static shell for /onboarding/:slug (noindex, nofollow, noarchive)
 * with matching Vienna Slate Plaque geometry and parallel modulepreload for OnboardingPage chunk,
 * eliminating the homepage flash and keeping Speed Index < 1.0s without touching the main site.
 */
function renderOnboardingShellHtml(baseHtml: string, onboardingChunkHref: string): string {
  const title = escapeHtmlAttr('VELTOR | Projekt-Onboarding');
  const description = escapeHtmlAttr(
    'Geschütztes Kunden-Onboarding von VELTOR für Website-Fakten, Impressum/UID, Fotos und Videos.'
  );
  let html = baseHtml
    .replace(/<html\s+lang="[^"]*"/i, '<html lang="de-AT"')
    .replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${description}">`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      '<meta name="robots" content="noindex, nofollow, noarchive">'
    )
    .replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '')
    .replace(/\s*<link\s+rel="ard"\s+href="[^"]*"\s*\/?>/i, '')
    .replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, '')
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${title}">`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${description}">`
    )
    .replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, '');

  if (onboardingChunkHref) {
    const safeHref = escapeHtmlAttr(onboardingChunkHref);
    html = html.replace(
      '</head>',
      `    <link rel="modulepreload" crossorigin href="${safeHref}">\n  </head>`
    );
  }

  const rootStart = html.indexOf('<div id="root">');
  const scriptStart = rootStart >= 0 ? html.indexOf('<script type="module"', rootStart) : -1;
  if (rootStart < 0 || scriptStart < 0) return html;

  const shell = `
      <div class="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-ink">
        <header class="sticky top-0 z-40 border-b border-brass/35 bg-basalt">
          <div class="mx-auto flex min-h-[64px] max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
            <div class="flex min-h-[44px] items-center gap-2.5 text-chalk">
              <img src="/favicon.svg" alt="" width="32" height="32" class="h-8 w-8 shrink-0 border border-brass/75">
              <div>
                <span class="block font-display text-sm font-extrabold leading-snug tracking-[0.22em] text-chalk">VELTOR</span>
                <span class="block font-mono-num text-[11px] leading-snug text-chalk-dim">GESCHÜTZTES KUNDEN-ONBOARDING</span>
              </div>
            </div>
          </div>
        </header>
        <main id="main-content">
          <section class="bg-basalt px-3 py-6 text-chalk sm:px-6 sm:py-8 lg:px-8">
            <div class="mx-auto max-w-5xl border border-brass/55 bg-basalt-plaque">
              <div class="h-1 w-full bg-brass" aria-hidden="true"></div>
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-basalt-rule px-4 py-3 font-mono-num text-xs tracking-[0.06em] sm:px-8">
                <span class="flex items-center gap-2.5 text-brass">
                  <span class="inline-block h-px w-5 bg-brass" aria-hidden="true"></span>
                  <span>PERSÖNLICHES PROJEKT-ONBOARDING</span>
                </span>
                <span class="text-chalk-dim">Verschlüsselter Upload · Zwischenspeicher aktiv</span>
              </div>
              <div class="p-5 sm:p-8">
                <h1 class="text-2xl font-extrabold leading-[1.1] tracking-[-0.025em] text-chalk sm:text-3xl">Alle Pflichtangaben, Fakten, Fotos &amp; Videos für Ihren Website-Aufbau.</h1>
                <p class="font-editorial mt-3 max-w-[68ch] text-base leading-relaxed text-chalk-muted">Tragen Sie hier alle Angaben ein, die sonst als Platzhalter offen bleiben (UID, Register, Leistungen, echte Kennzahlen, Team, Fotos &amp; Videos).</p>
              </div>
            </div>
          </section>
          <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
            <div class="mb-6 border border-stone-rule bg-ivory-paper p-4 sm:p-5">
              <span class="font-mono-num text-xs font-bold uppercase tracking-wider text-brass-ink">SCHRITT 1 VON 6</span>
              <div class="mt-2 h-2 w-full bg-stone"><div class="h-full w-1/4 bg-basalt"></div></div>
            </div>
            <div class="min-h-[640px] border-2 border-basalt bg-ivory-paper p-5 sm:p-8">
              <p class="text-sm font-semibold text-body">Onboarding-Formular wird geladen...</p>
            </div>
          </section>
        </main>
      </div>
    `;

  return `${html.slice(0, rootStart)}<div id="root">${shell}</div>\n    ${html.slice(scriptStart)}`;
}

/**
 * Post-build plugin: inlines compiled CSS directly into <head> for zero render-blocking
 * CSS requests (Sub-1.0s FCP/LCP), computes its exact SHA-256 CSP hash so strict
 * `style-src 'self' 'sha256-...'` works without `'unsafe-inline'`, places module scripts
 * at the end of <body>, and emits per-route static HTML entrypoints under dist/__routes/.
 */
function optimizeHtmlAssetsPlugin(): Plugin {
  let lastCssHash = '';
  let onboardingChunkPath = '';
  return {
    name: 'veltor-optimize-html-assets',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      const bundle = ctx.bundle;
      let output = html;

      if (bundle) {
        let cssText = '';
        for (const [fileName, asset] of Object.entries(bundle)) {
          if (fileName.endsWith('.css') && asset.type === 'asset') {
            cssText += String(asset.source);
            delete bundle[fileName];
          } else if (
            asset.type === 'chunk' &&
            fileName.startsWith('assets/OnboardingPage-') &&
            fileName.endsWith('.js')
          ) {
            onboardingChunkPath = `/${fileName}`;
          }
        }
        if (cssText) {
          lastCssHash = `sha256-${crypto.createHash('sha256').update(cssText, 'utf8').digest('base64')}`;
          output = output
            .replace(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi, '')
            .replace('</head>', `<style>${cssText}</style></head>`);
        }
      }

      const moduleScripts: string[] = [];
      const preloadLinks: string[] = [];
      output = output.replace(
        /<script\b[^>]*type=["']module["'][^>]*><\/script>\s*/gi,
        (match) => {
          const trimmed = match.trim();
          moduleScripts.push(trimmed);
          const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);
          if (srcMatch?.[1]) {
            preloadLinks.push(`<link rel="modulepreload" crossorigin href="${srcMatch[1]}">`);
          }
          return '';
        }
      );

      if (preloadLinks.length > 0) {
        output = output.replace('</head>', `    ${preloadLinks.join('\n    ')}\n  </head>`);
      }

      if (moduleScripts.length > 0) {
        output = output.replace(
          '</body>',
          `    ${moduleScripts.join('\n    ')}\n  </body>`
        );
      }

      return output;
    },
    writeBundle(outputOptions) {
      const outDir = outputOptions.dir || path.resolve('dist');
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const baseHtml = fs.readFileSync(indexPath, 'utf8');
      const routesDir = path.join(outDir, '__routes');
      fs.mkdirSync(routesDir, { recursive: true });
      for (const route of STATIC_SEO_ROUTES) {
        const html = renderStaticRouteHtml(baseHtml, route);
        fs.writeFileSync(path.join(routesDir, route.file), html, 'utf8');
      }
      fs.writeFileSync(
        path.join(routesDir, 'onboarding.html'),
        renderOnboardingShellHtml(baseHtml, onboardingChunkPath),
        'utf8'
      );
      fs.writeFileSync(path.join(outDir, '404.html'), renderNotFoundHtml(baseHtml), 'utf8');
      if (lastCssHash) {
        const vercelJsonPath = path.resolve('vercel.json');
        if (fs.existsSync(vercelJsonPath)) {
          const vercelContent = fs.readFileSync(vercelJsonPath, 'utf8');
          if (!vercelContent.includes(lastCssHash)) {
            throw new Error(
              `CSP style hash mismatch! Update vercel.json style-src to include '${lastCssHash}'.`
            );
          }
        }
      }
    },
  };
}

/**
 * Local Vite dev middleware for /api/lead-capture and /api/consent-state.
 */
function localApiPlugin(): Plugin {
  const readRawBody = async (
    req: AsyncIterable<Buffer | string>,
    maxBytes: number
  ): Promise<string> => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    for await (const chunk of req) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > maxBytes) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      chunks.push(buf);
    }
    return Buffer.concat(chunks).toString('utf8');
  };

  const readJsonBody = async (
    req: AsyncIterable<Buffer | string>,
    maxBytes: number
  ): Promise<Record<string, unknown>> => {
    const raw = await readRawBody(req, maxBytes);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new Error('INVALID_JSON');
    }
    return parsed as Record<string, unknown>;
  };

  return {
    name: 'veltor-local-api',
    configureServer(server) {
      server.middlewares.use('/api/consent-state', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('Vary', 'Origin, Cookie');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        try {
          const body = await readJsonBody(req, 4_096);
          const mod = await server.ssrLoadModule('/api/consent-state.ts');
          const result = await mod.handleConsentState({
            method: req.method || 'GET',
            headers: req.headers,
            body,
            remoteAddress: req.socket?.remoteAddress,
          });
          res.statusCode = result.status;
          if (result.corsOrigin) {
            res.setHeader('Access-Control-Allow-Origin', result.corsOrigin);
            res.setHeader('Access-Control-Allow-Credentials', 'true');
          }
          if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
            res.setHeader('Retry-After', String(result.retryAfterSeconds));
          }
          if (result.setCookies && result.setCookies.length > 0) {
            res.setHeader('Set-Cookie', result.setCookies);
          } else if (result.setCookie) {
            res.setHeader('Set-Cookie', result.setCookie);
          }
          res.end(JSON.stringify(result.payload));
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          res.statusCode = msg === 'PAYLOAD_TOO_LARGE' ? 413 : msg === 'INVALID_JSON' || err instanceof SyntaxError ? 400 : 500;
          res.end(JSON.stringify({ ok: false, error: 'Consent state request could not be processed.' }));
        }
      });

      server.middlewares.use('/api/verify-email', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('Vary', 'Origin');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
          return;
        }
        try {
          const body = await readJsonBody(req, 1_024);
          const mod = await server.ssrLoadModule('/api/verify-email.ts');
          const result = await mod.handleVerifyEmail({
            headers: req.headers,
            body,
            remoteAddress: req.socket?.remoteAddress,
          });
          res.statusCode = result.status;
          if (result.corsOrigin) {
            res.setHeader('Access-Control-Allow-Origin', result.corsOrigin);
            res.setHeader('Access-Control-Allow-Credentials', 'true');
          }
          if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
            res.setHeader('Retry-After', String(result.retryAfterSeconds));
          }
          res.end(JSON.stringify(result.payload));
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          res.statusCode = msg === 'PAYLOAD_TOO_LARGE' ? 413 : msg === 'INVALID_JSON' || err instanceof SyntaxError ? 400 : 500;
          res.end(JSON.stringify({ ok: false, error: 'Email verification request could not be processed.' }));
        }
      });

      server.middlewares.use('/api/lead-capture', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('Vary', 'Origin');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
          return;
        }
        try {
          const body = await readJsonBody(req, 16_384);
          const mod = await server.ssrLoadModule('/api/lead-capture.ts');
          const result = await mod.handleLeadCapture({
            headers: req.headers,
            body,
            remoteAddress: req.socket?.remoteAddress,
          });
          res.statusCode = result.status;
          if (result.corsOrigin) {
            res.setHeader('Access-Control-Allow-Origin', result.corsOrigin);
            res.setHeader('Access-Control-Allow-Credentials', 'true');
          }
          if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
            res.setHeader('Retry-After', String(result.retryAfterSeconds));
          }
          res.end(JSON.stringify(result.payload));
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          res.statusCode = msg === 'PAYLOAD_TOO_LARGE' ? 413 : msg === 'INVALID_JSON' || err instanceof SyntaxError ? 400 : 500;
          res.end(
            JSON.stringify({
              ok: false,
              error:
                'Request could not be processed automatically. Please email info@veltorweb.com directly.',
            })
          );
        }
      });

      server.middlewares.use('/api/webhook-status', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
          return;
        }
        try {
          const rawBody = await readRawBody(req, 8_192);
          const mod = await server.ssrLoadModule('/api/webhook-status.ts');
          const result = await mod.handleWebhookStatus({
            headers: req.headers,
            rawBody,
            remoteAddress: req.socket?.remoteAddress,
          });
          res.statusCode = result.status;
          if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
            res.setHeader('Retry-After', String(result.retryAfterSeconds));
          }
          res.end(JSON.stringify(result.payload));
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          res.statusCode = msg === 'PAYLOAD_TOO_LARGE' ? 413 : 500;
          res.end(JSON.stringify({ ok: false, error: 'Webhook processing failed.' }));
        }
      });

      server.middlewares.use('/api/unsubscribe', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        try {
          const rawBody = await readRawBody(req, 4_096);
          const mod = await server.ssrLoadModule('/api/unsubscribe.ts');
          const result = await mod.handleUnsubscribe({
            method: req.method || 'POST',
            url: req.originalUrl || req.url || '/api/unsubscribe',
            headers: req.headers,
            rawBody,
            remoteAddress: req.socket?.remoteAddress,
          });
          res.statusCode = result.status;
          if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
            res.setHeader('Retry-After', String(result.retryAfterSeconds));
          }
          res.end(JSON.stringify(result.payload));
        } catch {
          res.statusCode = 500;
          res.end(JSON.stringify({ ok: false, error: 'Unsubscribe processing failed.' }));
        }
      });

      server.middlewares.use('/api/onboarding-upload-url', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('Vary', 'Origin');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
          return;
        }
        try {
          const body = await readJsonBody(req, 4_096);
          const mod = await server.ssrLoadModule('/api/onboarding-upload-url.ts');
          const result = await mod.handleOnboardingUploadUrl({
            headers: req.headers,
            body,
            remoteAddress: req.socket?.remoteAddress,
          });
          res.statusCode = result.status;
          if (result.corsOrigin) {
            res.setHeader('Access-Control-Allow-Origin', result.corsOrigin);
            res.setHeader('Access-Control-Allow-Credentials', 'true');
          }
          if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
            res.setHeader('Retry-After', String(result.retryAfterSeconds));
          }
          res.end(JSON.stringify(result.payload));
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          res.statusCode = msg === 'PAYLOAD_TOO_LARGE' ? 413 : msg === 'INVALID_JSON' || err instanceof SyntaxError ? 400 : 500;
          res.end(JSON.stringify({ ok: false, error: 'Onboarding upload request failed.' }));
        }
      });

      server.middlewares.use('/api/onboarding-submit', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('Vary', 'Origin');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
          return;
        }
        try {
          const body = await readJsonBody(req, 81_920);
          const mod = await server.ssrLoadModule('/api/onboarding-submit.ts');
          const result = await mod.handleOnboardingSubmit({
            headers: req.headers,
            body,
            remoteAddress: req.socket?.remoteAddress,
          });
          res.statusCode = result.status;
          if (result.corsOrigin) {
            res.setHeader('Access-Control-Allow-Origin', result.corsOrigin);
            res.setHeader('Access-Control-Allow-Credentials', 'true');
          }
          if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
            res.setHeader('Retry-After', String(result.retryAfterSeconds));
          }
          res.end(JSON.stringify(result.payload));
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          res.statusCode = msg === 'PAYLOAD_TOO_LARGE' ? 413 : msg === 'INVALID_JSON' || err instanceof SyntaxError ? 400 : 500;
          res.end(JSON.stringify({ ok: false, error: 'Onboarding submission failed.' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), optimizeHtmlAssetsPlugin(), localApiPlugin()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    sourcemap: false,
  },
});
