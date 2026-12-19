#!/usr/bin/env bash
# VELTOR Sequence 3 Preview-Deployment Security Regression Gate
# Usage: PREVIEW_URL="https://<your-preview>.vercel.app" bash tests/security/verify-preview-security.sh
# Exits 0 when every security control rejects invalid/abusive requests as expected; non-zero otherwise.

set -euo pipefail

if [ -z "${PREVIEW_URL:-}" ]; then
  echo "ERROR: Set PREVIEW_URL to a deployed Vercel preview URL (not localhost), e.g.:" >&2
  echo "  PREVIEW_URL=\"https://veltor-website-git-main.vercel.app\" bash tests/security/verify-preview-security.sh" >&2
  exit 2
fi

case "$PREVIEW_URL" in
  http://localhost*|https://localhost*|http://127.0.0.1*|https://127.0.0.1*)
    echo "ERROR: PREVIEW_URL must target a remote HTTPS preview deployment, not localhost." >&2
    exit 2
    ;;
  https://*)
    ;;
  *)
    echo "ERROR: PREVIEW_URL must use https://." >&2
    exit 2
    ;;
esac

BASE="${PREVIEW_URL%/}"
FAILURES=0

assert_status() {
  local name="$1"
  local expected_regex="$2"
  local actual="$3"
  if [[ "$actual" =~ ^($expected_regex)$ ]]; then
    echo "PASS  [$actual] $name"
  else
    echo "FAIL  [$actual != $expected_regex] $name" >&2
    FAILURES=$((FAILURES + 1))
  fi
}

# 1. Cross-origin POST to /api/lead-capture must be rejected (403)
STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$BASE/api/lead-capture" \
  -H 'Content-Type: application/json' \
  -H 'Origin: https://untrusted.example' \
  -H 'Sec-Fetch-Site: cross-site' \
  -d '{"fullName":"Test User","company":"Test Co","workEmail":"test@example.com","privacyAccepted":true}')
assert_status "Cross-origin POST /api/lead-capture blocked" "403" "$STATUS"

# 2. Non-JSON Content-Type to /api/lead-capture must be rejected (415)
STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$BASE/api/lead-capture" \
  -H 'Content-Type: text/plain' \
  -H "Origin: $BASE" \
  -H 'Sec-Fetch-Site: same-origin' \
  -d 'plain-text-body')
assert_status "Non-JSON Content-Type /api/lead-capture blocked" "415" "$STATUS"

# 3. Short Idempotency-Key (< 16 chars) must be rejected (400)
STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$BASE/api/lead-capture" \
  -H 'Content-Type: application/json' \
  -H "Origin: $BASE" \
  -H 'Sec-Fetch-Site: same-origin' \
  -H 'Idempotency-Key: short123' \
  -d '{"fullName":"Test User","company":"Test Co","workEmail":"test@example.com","privacyAccepted":true}')
assert_status "Short Idempotency-Key (<16 chars) rejected" "400" "$STATUS"

# 4. Unexpected / mass-assignment field (role) must be rejected (400)
STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$BASE/api/lead-capture" \
  -H 'Content-Type: application/json' \
  -H "Origin: $BASE" \
  -H 'Sec-Fetch-Site: same-origin' \
  -d '{"fullName":"Test User","company":"Test Co","workEmail":"test@example.com","privacyAccepted":true,"role":"admin"}')
assert_status "Unexpected request field rejected" "400" "$STATUS"

# 5. String boolean ("false") on /api/consent-state must be rejected (400)
STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$BASE/api/consent-state" \
  -H 'Content-Type: application/json' \
  -H "Origin: $BASE" \
  -H 'Sec-Fetch-Site: same-origin' \
  -d '{"analytics":"false","marketing":false,"jurisdiction":"dach"}')
assert_status "String boolean on /api/consent-state rejected" "400" "$STATUS"

# 6. Unsigned / tampered /api/webhook-status must fail closed (401 when secret configured, 503 if unconfigured)
STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$BASE/api/webhook-status" \
  -H 'Content-Type: application/json' \
  -H "X-Veltor-Timestamp: $(date +%s)" \
  -H 'X-Veltor-Signature: v1=0000000000000000000000000000000000000000000000000000000000000000' \
  -d '{"referenceId":"VL-2026-ABCD1234","deliveryStatus":"delivered","provider":"make"}')
assert_status "Invalid HMAC on /api/webhook-status rejected fail-closed" "401|503" "$STATUS"

# 7. Invalid token on /api/unsubscribe must be rejected (400 when secret configured, 503 if unconfigured)
STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$BASE/api/unsubscribe?token=invalid.token" \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d 'List-Unsubscribe=One-Click')
assert_status "Invalid token on /api/unsubscribe rejected fail-closed" "400|503" "$STATUS"

# 8. Mandatory security response headers on apex page
HEADERS=$(curl -sSI "$BASE/" | tr -d '\r')
for hdr in \
  "strict-transport-security:" \
  "content-security-policy:" \
  "x-frame-options:" \
  "x-content-type-options:" \
  "referrer-policy:" \
  "permissions-policy:" \
  "cross-origin-opener-policy:" \
  "cross-origin-resource-policy:"; do
  if printf '%s\n' "$HEADERS" | grep -qi "^$hdr"; then
    echo "PASS  Header present: $hdr"
  else
    echo "FAIL  Missing security header: $hdr" >&2
    FAILURES=$((FAILURES + 1))
  fi
done

# 9. Cron reminder endpoint must reject requests without the Bearer CRON_SECRET (401 when configured, 503 if unconfigured)
STATUS=$(curl -sS -o /dev/null -w '%{http_code}' "$BASE/api/lead-reminders")
assert_status "Unauthorized /api/lead-reminders rejected fail-closed" "401|503" "$STATUS"

if [ "$FAILURES" -gt 0 ]; then
  echo "FAILED: $FAILURES security gate check(s) failed." >&2
  exit 1
fi

echo "ALL PREVIEW SECURITY GATE CHECKS PASSED."
exit 0
