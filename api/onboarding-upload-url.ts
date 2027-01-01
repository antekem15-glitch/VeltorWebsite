// VELTOR Client Onboarding — Token Verification & Direct Supabase Signed Upload URL Generator
// Bypasses Vercel's 4.5 MB serverless body cap so clients can upload large images (25 MB) & videos (250 MB)
// directly to a private Supabase Storage bucket with strict HMAC invite-token auth, MIME allowlist & rate limits.

import { randomBytes } from 'node:crypto';

export const runtime = 'nodejs';

import {
  buildSupabaseServerHeaders,
  checkSharedRateLimit,
  createRequestId,
  extractTrustedClientIp,
  findUnexpectedOrForbiddenKeys,
  hasJsonContentType,
  isPlainObject,
  isSafeOutboundHttpsUrl,
  isTrustedSameOrigin,
  readSupabaseServerKey,
  resolveAllowedCorsOrigin,
  safeServerFetch,
  sanitizeInternalError,
  type ApiHeaderMap,
} from './_lib/security.js';
import {
  ALL_ALLOWED_STORAGE_MIMES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  buildOnboardingSessionCookie,
  extractOnboardingToken,
  normalizeOnboardingSlug,
  normalizeSupabaseOrigin,
  readOnboardingBucket,
  validateUploadMetadata,
  verifyOnboardingToken,
} from './_lib/onboarding-auth.js';

const MAX_BODY_BYTES = 4_096;
const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 50;

const ALLOWED_BODY_KEYS = new Set([
  'action',
  'slug',
  'token',
  'category',
  'fileName',
  'mimeType',
  'sizeBytes',
]);

interface UploadUrlInput {
  headers: ApiHeaderMap;
  body: unknown;
  remoteAddress?: string;
}

interface UploadUrlResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
  corsOrigin?: string | null;
  setCookie?: string;
}

function encodeStoragePath(objectPath: string): string {
  return objectPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export async function handleOnboardingUploadUrl(
  input: UploadUrlInput
): Promise<UploadUrlResponse> {
  const requestId = createRequestId();
  const corsOrigin = resolveAllowedCorsOrigin(input.headers);

  if (!hasJsonContentType(input.headers)) {
    return {
      status: 415,
      corsOrigin,
      payload: { ok: false, error: 'Unsupported Media Type. Expected application/json.' },
    };
  }

  if (!isTrustedSameOrigin(input.headers)) {
    return {
      status: 403,
      corsOrigin: null,
      payload: { ok: false, error: 'Forbidden origin.' },
    };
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
      payload: { ok: false, error: 'Too many requests. Please wait a moment and try again.' },
    };
  }

  if (!isPlainObject(input.body)) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Invalid JSON request body.' },
    };
  }

  const badKeys = findUnexpectedOrForbiddenKeys(input.body, ALLOWED_BODY_KEYS);
  if (badKeys.length > 0) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Unexpected fields in request.' },
    };
  }

  const action = typeof input.body.action === 'string' ? input.body.action.trim() : '';
  const slug = normalizeOnboardingSlug(input.body.slug);
  const resolvedToken = extractOnboardingToken(input.headers, input.body.token);
  const tokenCheck = verifyOnboardingToken(slug, resolvedToken);

  if (!tokenCheck.valid) {
    return {
      status: 403,
      corsOrigin,
      payload: {
        ok: false,
        reason: tokenCheck.reason === 'expired' ? 'expired' : 'invalid',
        error:
          tokenCheck.reason === 'missing_secret'
            ? 'Onboarding portal is not configured yet.'
            : tokenCheck.reason === 'expired'
              ? 'This onboarding invite link has expired. Please request a fresh link.'
              : 'Invalid or expired onboarding invite link.',
      },
    };
  }

  const supabaseUrl = normalizeSupabaseOrigin(process.env.SUPABASE_URL);
  const supabaseKey = readSupabaseServerKey();
  const storageReady = Boolean(supabaseUrl && isSafeOutboundHttpsUrl(supabaseUrl) && supabaseKey);

  if (action === 'verify') {
    const providedBodyToken = typeof input.body.token === 'string' && input.body.token.trim().length > 0;
    return {
      status: 200,
      corsOrigin,
      setCookie: providedBodyToken
        ? buildOnboardingSessionCookie(resolvedToken, input.headers, tokenCheck.expiresAt)
        : undefined,
      payload: {
        ok: true,
        valid: true,
        slug,
        expiresAt: tokenCheck.expiresAt ?? null,
        storageReady,
        maxImageMb: Math.round(MAX_IMAGE_BYTES / (1024 * 1024)),
        maxVideoMb: Math.round(MAX_VIDEO_BYTES / (1024 * 1024)),
      },
    };
  }

  if (action !== 'sign-upload') {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Invalid action.' },
    };
  }

  const category = typeof input.body.category === 'string' ? input.body.category.trim() : '';
  const fileName = typeof input.body.fileName === 'string' ? input.body.fileName.trim() : '';
  const mimeType = typeof input.body.mimeType === 'string' ? input.body.mimeType.trim() : '';
  const sizeBytes = typeof input.body.sizeBytes === 'number' ? input.body.sizeBytes : NaN;

  const metaCheck = validateUploadMetadata({ category, fileName, mimeType, sizeBytes });
  if (!metaCheck.ok) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: metaCheck.error },
    };
  }

  if (!storageReady || !supabaseUrl) {
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error:
          'Direct file storage is not active yet. Please use the cloud link field (Google Drive / Dropbox / WeTransfer) instead.',
        code: 'STORAGE_NOT_CONFIGURED',
      },
    };
  }

  const bucket = readOnboardingBucket();
  const uniquePrefix = `${Date.now()}-${randomBytes(4).toString('hex')}`;
  const objectPath = `${slug}/${category}/${uniquePrefix}-${metaCheck.safeFileName}`;

  const requestSignedUrl = () => {
    const signEndpoint = `${supabaseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${encodeStoragePath(objectPath)}`;
    return safeServerFetch(signEndpoint, {
      method: 'POST',
      headers: buildSupabaseServerHeaders(supabaseKey, {
        'Content-Type': 'application/json',
        'x-upsert': 'false',
      }),
      body: JSON.stringify({}),
    });
  };

  try {
    let signRes = await requestSignedUrl();
    let createBucketStatus: number | null = null;
    let lastSignErrText = '';

    // Auto-provision private bucket once if supabase/onboarding.sql hasn't been executed yet.
    // Omit file_size_limit so it inherits the project's plan limit (works on both Supabase Free 50MB and Pro).
    if (!signRes.ok && (signRes.status === 400 || signRes.status === 404)) {
      lastSignErrText = await signRes.text().catch(() => '');
      const isMissingBucket =
        signRes.status === 404 ||
        (/bucket/i.test(lastSignErrText) && /(not\s*found|does\s*not\s*exist)/i.test(lastSignErrText));

      if (isMissingBucket) {
        let createRes = await safeServerFetch(`${supabaseUrl}/storage/v1/bucket`, {
          method: 'POST',
          headers: buildSupabaseServerHeaders(supabaseKey, {
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            id: bucket,
            name: bucket,
            public: false,
            allowed_mime_types: [...ALL_ALLOWED_STORAGE_MIMES],
          }),
        });
        createBucketStatus = createRes.status;

        // Fallback without allowed_mime_types in case the Storage instance rejects a MIME entry (server still enforces strict allowlist)
        if (!createRes.ok && createRes.status !== 409) {
          createRes = await safeServerFetch(`${supabaseUrl}/storage/v1/bucket`, {
            method: 'POST',
            headers: buildSupabaseServerHeaders(supabaseKey, {
              'Content-Type': 'application/json',
            }),
            body: JSON.stringify({
              id: bucket,
              name: bucket,
              public: false,
            }),
          });
          createBucketStatus = createRes.status;
        }

        if (createRes.ok || createRes.status === 409) {
          signRes = await requestSignedUrl();
          lastSignErrText = '';
        }
      }
    }

    if (!signRes.ok) {
      const rawErr = lastSignErrText || (await signRes.text().catch(() => ''));
      let safeReason = `HTTP_${signRes.status}`;
      try {
        const parsedErr = JSON.parse(rawErr) as { error?: unknown; message?: unknown; statusCode?: unknown };
        const codePart =
          typeof parsedErr.error === 'string'
            ? parsedErr.error
            : typeof parsedErr.message === 'string'
              ? parsedErr.message
              : '';
        if (codePart) {
          safeReason = `${signRes.status}:${codePart.replace(/[^a-zA-Z0-9 _.-]/g, '').slice(0, 60)}`;
        }
      } catch {
        // Non-JSON upstream error
      }
      if (createBucketStatus !== null) {
        safeReason = `${safeReason}|bucket:${createBucketStatus}`;
      }
      console.error('[veltor-onboarding-sign-upload-error]', {
        requestId,
        status: signRes.status,
        createBucketStatus,
        safeReason,
      });
      return {
        status: 502,
        corsOrigin,
        payload: {
          ok: false,
          error:
            'Upload preparation failed. Please try again or share a Google Drive / Dropbox link below.',
          code: safeReason,
          requestId,
        },
      };
    }

    const signData = (await signRes.json()) as { url?: unknown };
    if (typeof signData.url !== 'string' || !signData.url.startsWith('/')) {
      return {
        status: 502,
        corsOrigin,
        payload: {
          ok: false,
          error: 'Upload URL could not be created. Please use the cloud link field instead.',
          requestId,
        },
      };
    }

    const signedUrl = signData.url.startsWith('/storage/v1/')
      ? `${supabaseUrl}${signData.url}`
      : `${supabaseUrl}/storage/v1${signData.url}`;

    return {
      status: 200,
      corsOrigin,
      payload: {
        ok: true,
        signedUrl,
        bucket,
        objectPath,
        safeFileName: metaCheck.safeFileName,
        resolvedMimeType: metaCheck.resolvedMimeType,
      },
    };
  } catch (err) {
    const safeErr = sanitizeInternalError(err);
    console.error('[veltor-onboarding-sign-upload-exception]', {
      requestId,
      errorClass: safeErr.errorClass,
      summary: safeErr.summary,
    });
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Upload service is temporarily unavailable. Please try again or share a cloud link.',
        requestId,
      },
    };
  }
}

interface VercelReq {
  method?: string;
  headers: ApiHeaderMap;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'Origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  let parsedBody: unknown;
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      res.status(413).json({ ok: false, error: 'Payload too large.' });
      return;
    }
    try {
      const parsed: unknown = JSON.parse(req.body || '{}');
      if (!isPlainObject(parsed)) {
        res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
        return;
      }
      parsedBody = parsed;
    } catch {
      res.status(400).json({ ok: false, error: 'Malformed JSON body.' });
      return;
    }
  } else {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
      return;
    }
    if (Buffer.byteLength(JSON.stringify(req.body), 'utf8') > MAX_BODY_BYTES) {
      res.status(413).json({ ok: false, error: 'Payload too large.' });
      return;
    }
    parsedBody = req.body;
  }

  const result = await handleOnboardingUploadUrl({
    headers: req.headers,
    body: parsedBody,
    remoteAddress: req.socket?.remoteAddress,
  });
  if (result.setCookie) {
    res.setHeader('Set-Cookie', result.setCookie);
  }
  if (result.corsOrigin) {
    res.setHeader('Access-Control-Allow-Origin', result.corsOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  res.status(result.status).json(result.payload);
}
