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
      output = output.replace(
        /<script\b[^>]*type=["']module["'][^>]*><\/script>\s*/gi,
        (match) => {
          moduleScripts.push(match.trim());
          return '';
        }
      );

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
  return {
    name: 'veltor-local-api',
    configureServer(server) {
      server.middlewares.use('/api/consent-state', async (req, res) => {
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const raw = Buffer.concat(chunks).toString('utf8');
          const body = raw ? JSON.parse(raw) : {};
          const mod = await server.ssrLoadModule('/api/consent-state.ts');
          const result = await mod.handleConsentState({
            method: req.method || 'GET',
            headers: req.headers,
            body,
          });
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          if (result.setCookie) {
            res.setHeader('Set-Cookie', result.setCookie);
          }
          res.end(JSON.stringify(result.payload));
        } catch {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Consent state handler failed.' }));
        }
      });

      server.middlewares.use('/api/lead-capture', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed.' }));
          return;
        }
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const raw = Buffer.concat(chunks).toString('utf8');
          const body = raw ? JSON.parse(raw) : {};
          const mod = await server.ssrLoadModule('/api/lead-capture.ts');
          const result = await mod.handleLeadCapture({
            headers: req.headers,
            body,
          });
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result.payload));
        } catch {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error:
                'Request could not be processed automatically. Please email ante.katic@veltorweb.com directly.',
            })
          );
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
