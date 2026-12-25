import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Post-build plugin: inlines compiled CSS directly into <head> and ensures
 * module scripts sit at the end of <body> for zero render-blocking CSS & Sub-1.0s LCP.
 */
function inlineCssPlugin(): Plugin {
  return {
    name: 'veltor-inline-css',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      const bundle = ctx.bundle;
      if (!bundle) return html;

      let inlineStyle = '';
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (fileName.endsWith('.css') && asset.type === 'asset') {
          inlineStyle += `<style>${String(asset.source)}</style>`;
          delete bundle[fileName];
        }
      }

      let output = html
        .replace(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi, '')
        .replace('</head>', `${inlineStyle}</head>`);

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
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), inlineCssPlugin(), localApiPlugin()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    sourcemap: false,
  },
});
