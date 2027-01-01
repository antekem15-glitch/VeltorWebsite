# VELTOR Website, Client Onboarding & Naming Generator

## Scripts & Development

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
npm run test:onboarding
npm run test:naming
npm run test:email
```

## Private Client Link Generators

### 1. Client Onboarding Portal (`/onboarding/:slug`)

Generates a signed, time-limited HMAC-v2 invite link (default `14` days, configurable via `--days=1..90`). Any normalized slug works automatically; optional personal greeting presets live in `src/data/onboardingClients.ts`.

```bash
npm run onboarding:link -- muster-bau-gmbh de
npm run onboarding:link -- apex-solar-ltd en --days=21
```

Cross-device media follow-up: clients can reopen their personal link with `&ref=OB-YYYY-XXXXXXXX` (included in the confirmation email) or enter an existing reference ID directly in the portal to append files without creating duplicate records.

### 2. Private Corporate Naming Generator (`/namen`)

Generates a signed, time-limited invite link (default `5` days; use `--days=14` for longer client naming rounds). Metadata (`client`, `market`, `onboarding`) is stored exclusively in the URL fragment (`#...`) and never logged by servers.

```bash
npm run naming:link -- --client="Muster GmbH" --days=14 --market=dach
npm run naming:link -- --client="Apex Solar" --days=14 --market=ie --onboarding-slug=apex-solar
npm run naming:link -- --client="Muster GmbH" --onboarding="/onboarding/muster-bau-gmbh?k=..."
```

Supported `--market` values: `dach`, `ie`, `uk`, `us` (configures trademark registry links, domain check TLDs, email draft, and privacy policy route).

## Production Environment Checklist (Vercel)

- Set `ONBOARDING_TOKEN_SECRET` and a dedicated `NAMING_LINK_SECRET` (`openssl rand -hex 32`).
- Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` so rate limits on `/api/naming`, `/api/onboarding-upload-url`, and `/api/onboarding-submit` are enforced globally across serverless instances (without Upstash, limits fall back to per-isolate memory).
- Set `RESEND_API_KEY` + `LEAD_FROM_EMAIL` to enable automated client onboarding confirmation emails.
