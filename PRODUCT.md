# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are owners and managing directors of high-ticket B2B and local service businesses in DACH (Austria, Germany, Switzerland), the United States, and the Republic of Ireland. Core verticals include private medical and aesthetic clinics, law and advisory firms, skilled trades and energy/renewables contractors, and B2B consultancies.

They arrive with active paid, search, or outreach acquisition channels and need to stop losing qualified inquiries to slow websites, clunky contact flows, or delayed manual follow-up.

## Product Purpose

VELTOR builds fixed-price acquisition infrastructure combining high-speed websites and campaign landing pages with automated AI lead qualification, instant response workflows, and fail-safe lead capture across DACH, US, and Ireland.

Success means prospective clients understand the offer quickly, qualify their project through the multi-step intake or book a 15-minute discovery call via Cal.com, and every submitted lead is captured without data loss under the visitor's regional legal framework.

## Positioning

A single fixed-price system combining sub-second websites and conversion landing pages, immediate AI-assisted lead response and routing, and multi-jurisdiction legal compliance (DACH, US, and Ireland) delivered from one operator rather than split across separate web, automation, and compliance vendors.

## Operating Context

- Evaluated by time-constrained business owners and managing directors on both mobile and desktop, arriving from search, direct outreach, paid campaigns, or personalized video audit links (`/audit/:slug`).
- Sales workflow connects the landing-page qualification funnel (`/api/lead-capture`) and personalized walkthrough videos directly to 15-minute discovery calls (`https://cal.com/veltorcore/15min`), with server-side persistence (Supabase Postgres / Upstash queue) ahead of Make.com and transactional email delivery.
- Must operate cleanly across three switchable legal jurisdictions (`DE · DACH`, `EN · IE`, `EN · US`) with jurisdiction-accurate currency (`EUR` / `USD`), language (`de-AT`, `en-IE`, `en-US`), cookie consent rules, and standalone legal routes (`/impressum`, `/datenschutz`, `/legal-notice`, `/privacy-policy`, `/accessibility`).

## Capabilities and Constraints

- **Confirmed core capabilities:**
  - Switchable multi-jurisdiction web funnel (`DACH`, `IE`, `US`) with automatic `<html lang>` switching and jurisdiction-specific legal pages opening in a new tab so users are not pulled out of the funnel.
  - Multi-step qualification funnel with inline validation, attribution capture (UTMs, click IDs, referrer), idempotent serverless lead intake (`/api/lead-capture`), and source-aware confirmation view with Cal.com scheduling.
  - Personalized video audit route (`/audit/:slug`) hosting prospect walkthroughs.
  - Interactive user-controlled revenue-loss scenario calculator (model inputs controlled by the visitor; no unverified industry claim numbers).
  - Three fixed-fee package tiers in the current codebase: `VELTOR Core`, `VELTOR Vector Engine`, and `VELTOR Command`.
- **Technical and legal constraints:**
  - Strict epistemic integrity: never fabricate statistics, conversion lifts, review scores, customer counts, or testimonials.
  - Multi-jurisdiction compliance: § 5 ECG / § 14 UGB / § 5 DDG, EU GDPR, TKG 2021 / TDDDG (DACH); Companies Act 2014, E-Commerce Regulations 2003, EU GDPR, Data Protection Act 2018, S.I. No. 336/2011, DPC (Ireland); CAN-SPAM Act and applicable U.S. state privacy laws (US). The UK framework (Companies Act 2006, UK GDPR, PECR, ICO) is prepared in the disabled UK bundle for later reactivation.
  - Consent-gated analytics (Google Consent Mode v2 default denied; Microsoft Clarity `znslqz7dgk` loaded only after explicit opt-in) with visually equal Accept/Reject choices and zero dark patterns.
  - Performance and discovery constraints: sub-1.0 s LCP and Speed Index targets, zero render-blocking external CSS, strict HTTP security headers (`vercel.json`), and Agentic Discovery files (`robots.txt`, `sitemap.xml`, `llms.txt`, `/.well-known/ard.json`).
- **Explicitly open pre-launch facts (do not invent):**
  - Business telephone number (required for § 5 ECG / § 5 DDG and mobile click-to-call), currently marked as `[PLACEHOLDER]` in `src/i18n/veltorContent.ts`.
  - Austrian VAT / UID number or small-business VAT exemption status (§ 6 Abs. 1 Z 27 UStG), currently marked as `[PLACEHOLDER]` in `src/i18n/veltorContent.ts`.
  - Production environment credentials for Supabase, Upstash Redis, Make.com, Resend, and admin error alerts (documented in `.env.example`).

## Brand Commitments

- **Brand name & operator:** VELTOR, operated by Ante Katic, Speisinger Straße 18/1/9, 1130 Wien, Österreich (Wirtschaftskammer Wien / WKO, Fachgruppe UBIT; Magistratisches Bezirksamt des 16. Bezirkes).
- **Contact & booking endpoints:** `info@veltorweb.com` and `https://cal.com/veltorcore/15min`.
- **Voice:** Direct, factual, zero-fluff B2B tone in German (DACH) and English (IE/US). No hype adjectives, no em dashes, and no unverified percentage claims.

## Evidence on Hand

- **Existing repository assets:**
  - Personalized audit demo video: `public/audits/demo.mp4` (wired to `/audit/:slug` via `src/data/audits.ts`).
  - Brand icon: `public/favicon.svg`.
  - Existing production code and fail-safe lead pipeline: `api/lead-capture.ts`, `supabase/schema.sql`.
- **Confirmed absences (must not be fabricated):**
  - No approved client testimonials, review averages, or named customer case studies are currently on hand. Future work must rely strictly on verifiable process facts, contractual guarantees, or clearly labeled demo work until signed client approvals exist.

## Product Principles

1. **Verifiable facts over claims:** Every proof point must be inspectable (speed budgets, architecture guarantees, legal disclosures, or real demos) rather than invented statistics.
2. **Jurisdiction accuracy by default:** DACH, IE, and US users each see only their market's language, currency, and statutory legal framework without mixing terms (never "Impressum" in IE/US).
3. **Zero lost leads:** Every qualification path prioritizes low-friction mobile and desktop completion and durable server-side capture before downstream CRM or automation handoffs.
4. **Speed and compliance are product proof:** VELTOR's own site serves as a live demonstration of sub-second delivery, consent discipline, and clean engineering.

## Accessibility & Inclusion

- Target standard: **WCAG 2.2 Level AA** (aligned with EAA / EN 301 549 v3.2.1 / BaFG AT / BFSG DE / S.I. No. 636/2023 IE), with a dedicated `/accessibility` statement route.
- Required invariants: dynamic `<html lang>` matching active jurisdiction, >= 4.5:1 text/control contrast, visible keyboard focus with `scroll-margin-top` for sticky headers (SC 2.4.11), click alternatives for range/drag controls (SC 2.5.7), labeled progress bars and form inputs, and `prefers-reduced-motion` support.
