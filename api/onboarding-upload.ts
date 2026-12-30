// VELTOR Project Onboarding Upload Endpoint (/api/onboarding-upload?kind=logo|photo)
// - Same-origin only (no token/login): public guided form, CSRF-hardened
// - Raw binary body (JPG/PNG/WebP/HEIC/HEIF + sanitized SVG logo), max 4 MB (SVG max 1 MB)
// - Magic-byte verification, strict MIME allowlist per kind, atomic rate limiting
// - Stores into private Supabase Storage bucket; local dev previews without persistence
// - Fails closed in production when durable storage is not configured

export const runtime = 'nodejs';

import {
  MAX_ONBOARDING_UPLOAD_BYTES,
  buildStorageObjectUrl,
  readOnboardingBucket,
  readSupabaseConfig,
  validateUploadRequest,
} from './_lib/onboarding.js';
import {
  buildSupabaseServerHeaders,
  checkSharedRateLimit,
  createRequestId,
  extractTrustedClientIp,
  getHeader,
  isProductionRuntime,
  isTrustedSameOrigin,
  resolveAllowedCorsOrigin,
  safeServerFetch,
  sanitizeInternalError,
  type ApiHeaderMap,
} from './_lib/security.js';

const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 40;

export interface OnboardingUploadInput {
  method?: string;
  headers: ApiHeaderMap;
  body: Buffer | Uint8Array | ArrayBuffer | string | null | undefined;
  kind?: string | null;
  remoteAddress?: string;
}

export interface OnboardingUploadResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
  corsOrigin?: string | null;
}

function toBuffer(body: OnboardingUploadInput['body']): Buffer {
  if (Buffer.isBuffer(body)) return body;
  if (body instanceof Uint8Array) {
    return Buffer.from(body.buffer, body.byteOffset, body.byteLength);
  }
  if (body instanceof ArrayBuffer) return Buffer.from(body);
  if (typeof body === 'string') return Buffer.from(body, 'utf8');
  return Buffer.alloc(0);
}

export async function handleOnboardingUpload(
  input: OnboardingUploadInput
): Promise<OnboardingUploadResponse> {
  const requestId = createRequestId();
  const corsOrigin = resolveAllowedCorsOrigin(input.headers);

  if (input.method && input.method !== 'POST') {
    return { status: 405, corsOrigin, payload: { ok: false, error: 'Method not allowed.' } };
  }

  if (!isTrustedSameOrigin(input.headers)) {
    return { status: 403, corsOrigin: null, payload: { ok: false, error: 'Forbidden origin.' } };
  }

  const clientIp = extractTrustedClientIp(input.headers, input.remoteAddress);
  const rate = await checkSharedRateLimit({
    namespace: 'onboarding-upload',
    ip: clientIp,
    windowSeconds: RATE_WINDOW_SECONDS,
    maxRequests: RATE_MAX_REQUESTS,
  });
  if (!rate.allowed) {
    return {
      status: 429,
      corsOrigin,
      retryAfterSeconds: rate.retryAfterSeconds,
      payload: {
        ok: false,
        error: 'Zu viele Uploads in kurzer Zeit. Bitte warten Sie einen Moment.',
      },
    };
  }

  const body = toBuffer(input.body);
  const validation = validateUploadRequest({
    kind: input.kind,
    declaredMime: getHeader(input.headers, 'content-type'),
    body,
  });
  if (!validation.ok) {
    return {
      status: validation.status,
      corsOrigin,
      payload: { ok: false, error: validation.error },
    };
  }
  const upload = validation.upload;

  const supabase = readSupabaseConfig();
  if (!supabase) {
    if (isProductionRuntime()) {
      return {
        status: 503,
        corsOrigin,
        payload: {
          ok: false,
          error:
            'Der Datei-Upload ist derzeit nicht verfügbar. Bitte senden Sie Logo und Fotos per E-Mail an info@veltorweb.com.',
          code: 'STORAGE_NOT_CONFIGURED',
          requestId,
        },
      };
    }
    // Local development preview without Supabase: accept upload without persistence.
    return {
      status: 201,
      corsOrigin,
      payload: {
        ok: true,
        upload: { id: upload.id, kind: upload.kind, size: upload.size, type: upload.type },
      },
    };
  }

  try {
    const bucket = readOnboardingBucket();
    const targetUrl = buildStorageObjectUrl(supabase.url, bucket, upload.storagePath);
    const storageRes = await safeServerFetch(targetUrl, {
      method: 'POST',
      headers: buildSupabaseServerHeaders(supabase.key, {
        'Content-Type': upload.type,
        'x-upsert': 'false',
      }),
      body: new Uint8Array(body),
    });

    if (!storageRes.ok) {
      console.error('[veltor-onboarding-upload-error]', {
        requestId,
        status: storageRes.status,
      });
      return {
        status: 502,
        corsOrigin,
        payload: {
          ok: false,
          error: 'Der Upload konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.',
          requestId,
        },
      };
    }
  } catch (err) {
    const safeErr = sanitizeInternalError(err);
    console.error('[veltor-onboarding-upload-exception]', {
      requestId,
      errorClass: safeErr.errorClass,
      summary: safeErr.summary,
    });
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Der Upload-Dienst ist vorübergehend nicht erreichbar. Bitte versuchen Sie es erneut.',
        requestId,
      },
    };
  }

  return {
    status: 201,
    corsOrigin,
    payload: {
      ok: true,
      upload: { id: upload.id, kind: upload.kind, size: upload.size, type: upload.type },
    },
  };
}

// ---------------------------------------------------------------------------
// Vercel Node.js handler
// ---------------------------------------------------------------------------

interface VercelReq {
  method?: string;
  url?: string;
  headers: ApiHeaderMap;
  body?: unknown;
  socket?: { remoteAddress?: string };
  [Symbol.asyncIterator]?: () => AsyncIterator<Buffer | Uint8Array | string>;
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

function getRequestBodyBuffer(req: VercelReq): Buffer | null {
  const body = req.body;
  if (Buffer.isBuffer(body)) return body;
  if (body instanceof Uint8Array) return Buffer.from(body.buffer, body.byteOffset, body.byteLength);
  if (body instanceof ArrayBuffer) return Buffer.from(body);
  if (typeof body === 'string') return Buffer.from(body, 'utf8');
  return null;
}

async function readStreamBody(req: VercelReq): Promise<Buffer> {
  if (typeof req[Symbol.asyncIterator] !== 'function') return Buffer.alloc(0);
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req as AsyncIterable<Buffer | Uint8Array | string>) {
    const buf = Buffer.isBuffer(chunk)
      ? chunk
      : chunk instanceof Uint8Array
        ? Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength)
        : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_ONBOARDING_UPLOAD_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

function readKindFromUrl(url: string | undefined): string | null {
  try {
    return new URL(url || '/', 'http://localhost').searchParams.get('kind');
  } catch {
    return null;
  }
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'Origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const declaredLength = Number(getHeader(req.headers, 'content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_ONBOARDING_UPLOAD_BYTES) {
    res.status(413).json({ ok: false, error: 'Die Datei ist zu groß. Maximal 4 MB pro Datei.' });
    return;
  }

  try {
    const preParsed = getRequestBodyBuffer(req);
    const body = preParsed ?? (await readStreamBody(req));
    if (body.length > MAX_ONBOARDING_UPLOAD_BYTES) {
      res.status(413).json({ ok: false, error: 'Die Datei ist zu groß. Maximal 4 MB pro Datei.' });
      return;
    }

    const result = await handleOnboardingUpload({
      method: req.method,
      headers: req.headers,
      body,
      kind: readKindFromUrl(req.url),
      remoteAddress: req.socket?.remoteAddress,
    });

    if (result.corsOrigin) {
      res.setHeader('Access-Control-Allow-Origin', result.corsOrigin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
    }
    res.status(result.status).json(result.payload);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'PAYLOAD_TOO_LARGE') {
      res.status(413).json({ ok: false, error: 'Die Datei ist zu groß. Maximal 4 MB pro Datei.' });
      return;
    }
    const safeErr = sanitizeInternalError(err);
    console.error('[veltor-onboarding-upload-handler-error]', {
      errorClass: safeErr.errorClass,
      summary: safeErr.summary,
    });
    res.status(500).json({ ok: false, error: 'Der Upload konnte nicht verarbeitet werden.' });
  }
}
