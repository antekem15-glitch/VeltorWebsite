# VELTOR Multi-Jurisdiction Security Incident Runbook

**Data Controller / Operator:** Ante Katic (VELTOR), Speisinger Straße 18/1/9, 1130 Wien, Österreich (`ante.katic@veltorweb.com`)  
**Scope:** `veltorweb.com`, Vercel serverless functions (`/api/lead-capture`, `/api/consent-state`, `/api/webhook-status`, `/api/unsubscribe`), Supabase Postgres (`public.veltor_leads`), Upstash Redis (rate limiting, idempotency, fallback queue), Make.com webhooks, Resend transactional email, and any downstream LLM/AI automation providers connected via Make.com.

---

## 1. Detection & Triage (T+0 to T+2 Hours)

### Primary Detection Channels
- **HMAC-Signed Alert Webhooks (`ALERT_WEBHOOK_URL`):** Structured JSON alerts emitted by `api/lead-capture.ts` (`requestId`, `context`, `errorClass`, sanitized `summary`, `timestamp`) signed with `X-Veltor-Signature` (`v1=<hmac-sha256>`) and `X-Veltor-Timestamp`. Verify signatures fail-closed before automating incident paging.
- **Structured Runtime Logs (Vercel Logs):** Monitor `[veltor-lead-capture-error]`, `[veltor-webhook-status-error]`, `[veltor-consent-legacy-read]`, and `[veltor-unsubscribe-supabase-error]`. Logs contain `requestId`, `errorClass`, and truncated HMAC IP hashes (`ipHash`) only—never raw PII or credentials.
- **Provider Dashboards & Abuse Signals:**
  - Elevated `401` on `/api/webhook-status` (possible webhook secret brute-force or replay).
  - Elevated `403` / `409` / `429` on `/api/lead-capture` (CSRF probing, idempotency collisions, or bot floods).
  - Unexpected `supabase-primary-failed-falling-back` alerts (DB outage or RLS/auth failure shifting leads to `veltor_lead_queue` in Upstash).
  - Sudden Resend bounce/complaint spikes or unexpected Make.com scenario executions.

### Immediate Containment Checklist (First 60 Minutes)
1. Assign Incident Commander (Ante Katic) and open a timestamped incident log (`T+0` = moment of awareness under GDPR Art. 33(1)).
2. Preserve forensic evidence before mutating infrastructure: export Vercel logs, Supabase audit logs, Upstash queue snapshots, Resend event logs, and Make.com execution histories for the prior 30 days.
3. Determine affected jurisdictions (`jurisdiction` column: `dach`, `uk`, `ie`), data categories (business contact details, optional phone, domain, attribution metadata), and whether special-category data (GDPR Art. 9) was inadvertently submitted.
4. Isolate compromised credentials or webhooks immediately following Section 3 below.

---

## 2. 72-Hour Supervisory Authority Breach Notification Paths

Where a personal data breach is not unlikely to result in a risk to the rights and freedoms of natural persons, notify the competent supervisory authority **without undue delay and no later than 72 hours** after becoming aware (phased reporting under Art. 33(4) is permitted if full details are not yet available).

### Austria (Lead Establishment — DACH)
- **Authority:** Österreichische Datenschutzbehörde (**DSB**)
- **Address / Contact:** Barichgasse 40–42, 1030 Wien, Österreich · `dsb@dsb.gv.at` · https://www.dsb.gv.at
- **Legal Basis:** EU GDPR Art. 33 & Austrian DSG
- **Path:** Submit via the official DSB Data Breach Notification form (Meldung einer Verletzung des Schutzes personenbezogener Daten). As VELTOR's main EU establishment is in Vienna, the DSB acts as Lead Supervisory Authority for cross-border EU processing under the One-Stop-Shop mechanism (Art. 56 GDPR) unless local-only impact applies.

### Germany (DACH — Private vs. Federal Split)
- **Private-Sector Entities (B2B clients / non-federal controllers):** Competent state data protection authority (**Landesdatenschutzbeauftragte / Aufsichtsbehörde des jeweiligen Bundeslandes**, e.g. BayLDA in Bavaria, LfDI Baden-Württemberg, BlnBDI in Berlin, LDI NRW, HmbBfDI in Hamburg, etc.) according to the affected controller's registered seat — directory at https://www.bfdi.bund.de/DE/Service/Anschriften/Laender/Laender-node.html.
- **Federal Public Bodies & Telecommunications/Postal Providers:** Der Bundesbeauftragte für den Datenschutz und die Informationsfreiheit (**BfDI**), Graurheindorfer Str. 153, 53117 Bonn · `poststelle@bfdi.bund.de` · https://www.bfdi.bund.de.
- **Legal Basis:** EU GDPR Art. 33 & DE BDSG.

### Switzerland (DACH — Non-EU)
- **Authority:** Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter (**EDÖB**)
- **Address / Contact:** Feldeggweg 1, 3003 Bern, Schweiz · https://www.edoeb.admin.ch (online data breach portal)
- **Legal Basis:** Art. 24 Swiss Federal Act on Data Protection (revDSG / FADP) — notify **as promptly as possible** ("so rasch als möglich") when a breach is likely to result in a **high risk** to the personality or fundamental rights of affected Swiss data subjects.

### United Kingdom (England & Wales)
- **Authority:** Information Commissioner's Office (**ICO**)
- **Address / Contact:** Wycliffe House, Water Lane, Wilmslow, Cheshire SK9 5AF · https://ico.org.uk/for-organisations/report-a-breach/ · Helpline: +44 303 123 1113
- **Legal Basis:** UK GDPR Art. 33 & Data Protection Act 2018 (72-hour deadline; UK is outside the EU One-Stop-Shop, so ICO must be notified separately whenever UK data subjects are affected).

### Republic of Ireland
- **Authority:** Data Protection Commission (**DPC**)
- **Address / Contact:** 21 Fitzwilliam Square South, Dublin 2, D02 RD28, Ireland · https://forms.dataprotection.ie/report-a-breach-of-personal-data
- **Legal Basis:** EU GDPR Art. 33 & Irish Data Protection Act 2018 (72-hour deadline; coordinate via Lead Supervisory Authority DSB for cross-border EU processing, or notify DPC directly where Irish local controller/processor obligations apply).

### Individual Notification Criteria (GDPR Art. 34 / UK GDPR Art. 34)
Notify affected individuals **without undue delay** in plain, clear language when the breach is likely to result in a **high risk** to their rights and freedoms (for example: exposed credentials, financial/billing data, identity-theft risk, sensitive clinic/legal inquiry context, or targeted spear-phishing risk using exposed lead details).
- **Required contents (Art. 34(2)):** Nature of the breach, contact point (`ante.katic@veltorweb.com`), likely consequences, and concrete measures taken or proposed to mitigate adverse effects.
- **Exemptions (Art. 34(3)):** Individual notification is not required if (a) strong encryption/pseudonymization rendered the compromised data unintelligible to unauthorized parties, (b) subsequent containment eliminated the likelihood of high risk, or (c) individual notice would involve disproportionate effort (in which case a public communication is required).
- **Internal Breach Register (Art. 33(5)):** Record every incident—even non-notifiable ones—with facts, impact assessment, and corrective actions.

---

## 3. LLM Provider Compromise & Secret Rotation Order

Although `veltorweb.com` executes deterministic lead routing without calling an LLM directly from Vercel, downstream Make.com / client AI-triage workflows may connect to external LLM APIs. If an LLM provider, automation platform, or runtime secret is compromised, execute rotation in this strict order to eliminate exposure while avoiding downtime:

### Step 1: Immediate Provider Containment (0–15 Minutes)
1. **Revoke and rotate compromised LLM API keys** directly inside the LLM provider console (OpenAI / Anthropic / Google AI Studio / Vertex AI).
2. Pause affected Make.com scenarios temporarily so queued leads remain safely buffered in Supabase Postgres (`veltor_leads`) or Upstash Redis (`veltor_lead_queue`) without loss.

### Step 2: 30-Day Audit Log Review (15–120 Minutes)
1. Pull **30 days of provider API usage, billing, and audit logs** (LLM provider console, Make.com execution logs, Vercel runtime logs, Supabase Postgres logs, Resend delivery logs, Upstash command logs).
2. Identify whether prompts, completion logs, webhook payloads, or environment variables were exfiltrated, and determine the exact exposure window and affected `reference_id` records.

### Step 3: Downstream Secret Rotation Order & Zero-Downtime Rollover
If prompts, webhook payloads, logs, or Vercel environment settings could have been exposed, rotate all downstream credentials in order (generate every secret with `openssl rand -hex 32`):

1. **LLM Provider API Keys** (Make.com / external AI workers) — revoke old keys immediately after deploying new keys to paused scenarios.
2. **Resend API Key (`RESEND_API_KEY`)** — create a new scoped sending key in Resend, update Vercel env, redeploy, then revoke the old key.
3. **Supabase Service Role Key (`SUPABASE_SERVICE_ROLE_KEY`)** — rotate JWT/service role key in Supabase Dashboard (during brief rotation window, `api/lead-capture.ts` automatically falls back to Upstash `veltor_lead_queue` so zero leads are lost; replay queued items once the new key is live in Vercel).
4. **Upstash Redis REST Token (`UPSTASH_REDIS_REST_TOKEN`)** — rotate token in Upstash console, update Vercel env, redeploy.
5. **Webhook & Unsubscribe Signing Secrets (`WEBHOOK_SIGNING_SECRET`, `MAKE_WEBHOOK_SECRET`, `SERVER_CONVERSION_WEBHOOK_SECRET`, `ALERT_WEBHOOK_SECRET`, `UNSUBSCRIBE_SIGNING_SECRET`)** — update receiver first (Make.com / alert sink), update Vercel env, redeploy, verify a signed `/api/webhook-status` health check, then retire the previous secret.
6. **Consent Cookie Signing Secret (Zero-Downtime Dual-Key Rollover):**
   - Copy the current `CONSENT_SIGNING_SECRET` value into `CONSENT_SIGNING_SECRET_PREVIOUS`.
   - Set a fresh 256-bit hex secret in `CONSENT_SIGNING_SECRET` and redeploy.
   - `api/consent-state.ts` verifies existing `__Host-veltor_consent_v2` cookies against `CONSENT_SIGNING_SECRET_PREVIOUS` and automatically re-signs them onto `CONSENT_SIGNING_SECRET` on the next `GET /api/consent-state` without forcing users to lose consent state.
   - Remove `CONSENT_SIGNING_SECRET_PREVIOUS` after the transition window (or immediately if the previous signing secret itself was confirmed compromised, forcing clean re-consent).

---

## 4. HSTS Preload Operational Warning (`hstspreload.org`)

`vercel.json` currently sends:
```text
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

> **CRITICAL OPERATIONAL WARNING:** Submitting `veltorweb.com` to **`https://hstspreload.org`** is effectively **permanent**. Once accepted into Chrome, Firefox, Safari, and Edge preload lists:
> - Browsers will **hard-refuse plain HTTP** connections to `veltorweb.com` **and every subdomain** (`includeSubDomains`) before any network request is made, with no user click-through bypass.
> - Removal from browser preload lists requires removing the `preload` directive, submitting a removal request, and waiting **several months** for all major browser release channels to ship the removal.
> - Before ever submitting `veltorweb.com` to `hstspreload.org`, verify that **every current and future subdomain** (marketing, mail-tracking, staging, docs, APIs) supports valid HTTPS with automated TLS certificate renewal.
