---
name: VELTOR
description: Viennese basalt-and-brass architectural practice plaque for high-ticket B2B web infrastructure and AI lead recovery across DACH, UK, and Ireland.
colors:
  basalt: "#14181C"
  basalt-plaque: "#171C21"
  basalt-raised: "#1F252C"
  basalt-rule: "#2E363E"
  chalk: "#F5F2EC"
  chalk-muted: "#C8C2B6"
  chalk-dim: "#9EA6AE"
  ivory: "#F2EFE9"
  ivory-paper: "#FAF8F4"
  stone: "#E7E2D8"
  stone-rule: "#CBC4B6"
  ink: "#14181C"
  body: "#343B42"
  muted: "#525A62"
  brass: "#C6A15B"
  brass-hover: "#D4B26E"
  brass-ink: "#75561B"
  brass-soft: "#F4ECD9"
  signal: "#0D6E52"
  signal-bright: "#4FD1A5"
  signal-soft: "#E3F2EC"
  loss: "#9B2C22"
  loss-soft: "#F8EAE8"
typography:
  display:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "3.3rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  editorial:
    fontFamily: "Source Serif 4, Georgia, Cambria, Times New Roman, serif"
    fontSize: "1.16rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  body:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  mono:
    fontFamily: "Azeret Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.08em"
rounded:
  none: "0px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "64px"
  2xl: "96px"
components:
  button-primary-brass:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.basalt}"
    rounded: "{rounded.none}"
    padding: "12px 28px"
    height: "52px"
  button-primary-brass-hover:
    backgroundColor: "{colors.brass-hover}"
  button-primary-basalt:
    backgroundColor: "{colors.basalt}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
    height: "52px"
  button-primary-basalt-hover:
    backgroundColor: "{colors.basalt-raised}"
  button-secondary-dark:
    backgroundColor: "transparent"
    textColor: "{colors.chalk}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
    height: "54px"
  specification-plate:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px"
  jurisdiction-tab-active:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.basalt}"
    rounded: "{rounded.none}"
    padding: "8px 10px"
    height: "44px"
---

# Design System: VELTOR

## Overview

**Creative North Star: "Vienna Slate Plaque (`Wiener Kanzleischild`)"**

VELTOR's interface draws from engraved basalt-and-brass architectural practice plaques used by Viennese medical clinics, law partnerships, and engineering offices. High-ticket B2B buyers evaluating €4,900–€10,000+ infrastructure builds distrust generic dark neon AI templates and floating SaaS card grids. Every surface in this system is solid stone, warm chalk ivory, or honed basalt separated by calibrated hairlines rather than blurred glass or glowing borders.

Authority is established through material contrast and inspectable facts: the dark basalt hero plaque frames an inset warm-ivory System Estimator where visitors test lead-response lag in real time before entering an email address. Below the fold, the page alternates purposefully between Warm Ivory (`#F2EFE9`), Honed Warm Stone (`#E7E2D8`), and Deep Basalt (`#14181C`) with distinct section compositions—editorial ledger tables, continuous hairline matrices, material-flipped pricing plates, and horizontal engineering stack rows.

**Key Characteristics:**
- Sharp architectural edges (0px radius across plaques, plates, buttons, and inputs).
- Zero neon glow, zero background grids, zero gradient stripe chrome, and zero pill eyebrows above headlines.
- Material inversion as hierarchy: elevated recommendations (`SystemEstimator`, `VELTOR Vector Engine`, One-Time Setup contract) flip from basalt to warm ivory topped with a 4px satin-brass bar.
- Strict WCAG 2.2 Level AA contrast (>= 4.5:1) verified across both basalt and ivory planes, with self-hosted variable fonts for sub-1.5 s mobile LCP.

## Colors

A restrained architectural stone-and-metal palette: basalt dark surfaces and warm ivory/stone light planes unified by one metallic accent (Satin Brass) and two strictly functional status signals (Emerald for verified/recovered states, Oxblood for lost-lead/error states).

### Primary (Metallic Accent)
- **Satin Brass** (`#C6A15B`): Primary CTA fill on basalt (`#14181C` ink, 7.7:1 contrast), engraved plaque borders, active jurisdiction tabs, and key numeric highlights on dark surfaces.
- **Burnished Brass Hover** (`#D4B26E`): Hover state for Satin Brass primary actions on basalt (9.2:1 contrast with basalt ink).
- **Engraved Brass Ink** (`#75561B`): Brass accent darkened specifically for light surfaces (`#F2EFE9` ivory at 5.9:1, `#FAF8F4` paper at 6.3:1, `#E7E2D8` stone at 5.2:1) used on package thresholds, inline text links, and mono register labels.
- **Brass Wash** (`#F4ECD9`): Subtle warm highlight reserve for light surfaces.

### Functional Signals
- **Verified Emerald** (`#0D6E52`): Confirmed lead-recovery values, passed checks, and positive form validation on ivory/paper surfaces (5.4:1+ contrast).
- **Bright Emerald** (`#4FD1A5`): Verified deliverables and active status accents exclusively on dark basalt surfaces (10.1:1 contrast).
- **Emerald Wash** (`#E3F2EC`): Tinted highlight behind the VELTOR "After" column in the Before/After ledger and carried-over selection banners.
- **Oxblood Loss** (`#9B2C22`): Strictly reserved for "Before" agency failure rows, the current lag bar inside the System Estimator, and form validation errors (6.0:1 contrast on ivory).
- **Oxblood Wash** (`#F8EAE8`): Background tint for form validation alert banners.

### Neutral (Architectural Surfaces & Ink)
- **Honed Basalt** (`#14181C`): Header, outer hero surround, packages/architecture band, legal footer, and primary dark button fills on light grounds.
- **Plaque Slate** (`#171C21`): Primary framed hero plaque and recessed dark package/contract plates.
- **Raised Basalt** (`#1F252C`): Hover state for dark basalt buttons and dark controls.
- **Basalt Hairline** (`#2E363E`): Structural 1px dividers inside basalt sections.
- **Chalk Ink** (`#F5F2EC`), **Warm Stone Ink** (`#C8C2B6`), **Dim Register Ink** (`#9EA6AE`): Three contrast-verified text roles on basalt (15.8:1, 9.9:1, and 7.1:1).
- **Warm Ivory** (`#F2EFE9`): Proof folio ground, inset System Estimator surface, elevated recommended package plate, and intake funnel section ground.
- **Ivory Paper** (`#FAF8F4`): Elevated specification sheets, sector matrix cells, registry bar, cookie banner, and 4-step form container.
- **Honed Warm Stone** (`#E7E2D8`): Dedicated ground for the 4-sector matrix section and inactive track backgrounds.
- **Stone Hairline** (`#CBC4B6`): Crisp 1px rules on light surfaces.
- **Basalt Ink** (`#14181C`), **Body Slate** (`#343B42`), **Muted Slate** (`#525A62`): Three contrast-verified text roles on light surfaces (15.8:1, 9.8:1, and 6.1:1 on ivory).

### Named Rules
**The Two-Brass Rule.** Never place `#C6A15B` Satin Brass text on Warm Ivory or Warm Stone surfaces; always switch to `#75561B` Engraved Brass Ink on light grounds so every label exceeds WCAG AA 4.5:1.
**The Material Flip Rule.** Never add glow, drop-shadow halo, or floating pill badges to signal a primary card; elevate priority items (`SystemEstimator`, `VELTOR Vector Engine`, One-Time Setup contract) by flipping their material from Basalt to Warm Ivory with a solid 4px Satin Brass top bar.

## Typography

**Display & UI Font:** `Archivo` (variable self-hosted WOFF2, weights 400–800), chosen for compact European architectural geometry that reads authoritatively in both German compound nouns and English headlines.
**Editorial Prose Font:** `Source Serif 4` (variable self-hosted WOFF2, weights 400–600), providing calm executive legibility for lead paragraphs, sector outcomes, and contract summaries.
**Telemetry & Legal Mono Font:** `Azeret Mono` (variable self-hosted WOFF2, weights 400–600), strictly reserved for live measurements, prices, legal provenance tags, and latency deltas—never used for display headlines.

**Metric-Override Fallback Faces:** `Archivo Fallback`, `Source Serif 4 Fallback`, and `Azeret Mono Fallback` are intentional `@font-face` declarations with `size-adjust`/`ascent-override` metrics. They match the self-hosted fonts closely enough to keep CLS at 0 while the WOFF2 files load, and are not a separate brand typeface.

**Micro UI Steps:** dense navigation, telemetry, and legal microcopy intentionally use literal `10px`, `11px`, `13px`, and `15px` steps below the main ramp. They are reserved for non-prose UI chrome, never for headlines or buyer-facing paragraphs.

### Hierarchy
- **Display Hero (`h1`)** (800 weight, `clamp(1.85rem, 3.9vw, 3.3rem)`, line-height 1.05, tracking `-0.03em`): Single dominant thesis inside the hero plaque, `text-wrap: balance`.
- **Section Headline (`h2`)** (800 weight, `1.875rem`–`2.25rem`, line-height 1.12, tracking `-0.025em`): Declarative claim opening each major band.
- **Editorial Lead (`p.font-editorial`)** (400 weight, `1rem`–`1.22rem`, line-height 1.55, measure `56ch`–`66ch`): Subheadlines and outcome statements in `Source Serif 4`.
- **UI Body & Lists** (400–700 weight, `0.75rem`–`0.875rem`, line-height 1.6): Scannable deliverables, form labels, and legal disclosures in `Archivo`.
- **Register / Telemetry Label (`.font-mono-num`)** (600 weight, `10px`–`11px`, tracking `0.06em`–`0.14em`, `tabular-nums`): Live metrics, region codes (`DE · AT · CH`, `England & Wales`, `Republic of Ireland`), layer markers, and price ranges.

## Layout

Centered `max-w-7xl` (1280px) architectural container with responsive horizontal gutters (`16px` mobile, `24px` tablet, `32px` desktop) and generous vertical band cadence (`64px` mobile, `96px` desktop). Section layouts vary deliberately from band to band:
1. **Hero Plaque:** 12-column framed basalt split (7 cols thesis + 5 cols inset ivory estimator).
2. **Proof Folio (`#proof`):** Asymmetric 7/5 header over a full-width 12-column hairline ledger and unboxed 4-column spec strip.
3. **Sector Matrix (`#sectors`):** Continuous `1px` hairline-divided 2×2 architectural grid (`gap-px`) above an unboxed 2-column Fit/Not-Fit split.
4. **Packages & Stack (`#packages`, `#architecture`, `#process`):** 3-column material-flipped tier grid, horizontal 12-column architectural stack rows (6 / 6 split), and 2-column contract separation folio.
5. **Qualification Funnel (`#funnel`):** 5/7 split on desktop reversing to form-first (`order-1`) on mobile phones.

## Elevation & Depth

Architecture relies primarily on **tonal and material layering** (Basalt `#14181C` vs. Plaque Slate `#171C21` vs. Warm Ivory `#F2EFE9` vs. Ivory Paper `#FAF8F4`) and crisp `1px`–`2px` solid rules rather than pervasive shadows.

- **Shadow Vocabulary:**
  - `shadow-plaque-plate` (`0 22px 48px -20px rgb(8 10 13 / 0.55)`): Applied exclusively to elevated Warm Ivory plates sitting inside dark Basalt bands (`SystemEstimator` and the recommended `VELTOR Vector Engine` package) to ground their physical contrast.
  - `shadow-lg`: Used only on the fixed bottom `CookieBanner` dialog to separate it from underlying scrolled content.

## Shapes

Strict **0px architectural geometry** across every container, button, tab, input, and badge—referencing engraved stone plaques and formal German/UK/Irish legal folios. Borders carry structural meaning:
- `1px solid rgba(198, 161, 91, 0.55)`: Outer perimeter of the Hero Plaque.
- `4px solid #C6A15B` (top border only): Material register header crowning elevated Ivory plates (`SystemEstimator`, `VELTOR Vector Engine`, One-Time Setup contract).
- `2px solid #14181C`: Active intake form container, legal document frame, and top rules of editorial ledgers.
- `3px solid #C6A15B` (`outline-offset: 2px`): Global `:focus-visible` keyboard ring across both dark and light planes.

## Components

### Primary Satin-Brass Button
High-salience conversion trigger reserved for primary actions on dark Basalt surfaces and the final Step 4 form submit.
- **Shape & Padding:** Sharp 0px corners, minimum `52px` height (`min-h-[52px]`), `12px 28px` padding.
- **Colors & States:** `#C6A15B` background with `#14181C` bold text (`Archivo` 800). Hover shifts to `#D4B26E`; focus displays 3px brass outline with 2px offset; disabled drops to 60% opacity with `cursor: not-allowed`.

### Primary Basalt Button
High-contrast dark anchor action used inside Warm Ivory and Ivory Paper surfaces (Estimator CTA, recommended tier CTA, funnel step progression).
- **Shape & Padding:** Sharp 0px corners, `50px`–`52px` minimum height, `12px 24px` padding.
- **Colors & States:** `#14181C` background with `#F2EFE9` bold text. Hover shifts to `#1F252C`; active selection tiles inside light forms pair `#14181C` fill with `#C6A15B` brass checkmarks/numerals.

### Jurisdiction Switcher
Compact 3-way segmented regional control (`DE · DACH`, `EN · UK`, `EN · IE`) switching language, currency (`EUR`/`GBP`), `<html lang>`, and statutory compliance routes in real time.
- **Shape & Padding:** `1px` outer border (`#2E363E` on dark, `#CBC4B6` on light), `44px × 44px` minimum tap targets per button, `Azeret Mono` 11px uppercase.
- **States:** Active tab fills `#C6A15B` with `#14181C` text on dark headers/footers (or `#14181C` with `#F2EFE9` text on light legal pages); `aria-pressed` tracks state.

### Signature Component: Inset Specification Estimator (`SystemEstimator`)
Interactive 3-parameter click configurator mounted inside the Hero Plaque without requiring an email address.
- **Anatomy:** Warm Ivory (`#F2EFE9`) plate topped with a `4px` Satin Brass bar; sector/volume/response click matrices; live `aria-live="polite"` Ivory Paper output box featuring the **Lead-Recovery Latency Scale** (Oxblood `#9B2C22` current-lag bar contracting dynamically against VELTOR's Verified Emerald `#0D6E52` `< 60 s` capture bar), recommended VELTOR tier + price range, and a Basalt CTA pre-filling both sector and tier into `#funnel`.

### Engraved Sector Ledger (`ProofMatrix`)
2×2 continuous hairline matrix (`gap-px` inside a `1px` basalt border) pairing sector icons (`Stethoscope`, `Scale`, `Sun`, `Building2`), regional provenance badges, `Source Serif 4` outcome statements, strictly separated Mechanism / Timing / Legal Framework / Tier rows, and full-width bottom action bars that jump directly to Funnel Step 2.

### 4-Step Qualification Funnel (`MultiStepFunnel`)
Engraved `2px` Basalt-bordered intake sheet on Warm Ivory with clickable completed-step milestones, progress bar (`role="progressbar"`), smart business-email company/domain inference, inline positive (`#0D6E52`) and error (`#9B2C22`) validation, progressive optional phone disclosure, and legally separated Art. 6(1)(b) / Art. 6(1)(a) checkboxes.

### Cookie Consent Dialog (`CookieBanner`)
Fixed bottom Ivory Paper bar with `2px` Basalt top border and strictly equal visual weight on both `Reject All` and `Accept All` (`border-2 border-basalt bg-basalt text-ivory`) to guarantee zero dark patterns across DACH, UK, and Ireland.

## Do's and Don'ts

### Do:
- **Do** preserve the `public/favicon.svg` emblem framed in a crisp 1px Satin Brass border (`border-brass/75`) on dark basalt headers and footers.
- **Do** use `Source Serif 4` (`.font-editorial`) for multi-sentence buyer outcomes and lead copy, and `Azeret Mono` (`.font-mono-num`) exclusively for live telemetry, pricing, delivery windows, and legal citations.
- **Do** maintain >= 4.5:1 text contrast on every surface (`#75561B` Engraved Brass Ink on light; `#C6A15B` Satin Brass on dark) and >= 44px touch targets on every interactive control.
- **Do** keep `Reject All` and `Accept All` visually identical in `CookieBanner`, and keep legal disclosures strictly separated by jurisdiction (`DACH`, `UK`, `IE`).
- **Do** honor `prefers-reduced-motion: reduce` by disabling entrance animations and collapsing transitions to fast opacity/color shifts.

### Don't:
- **Don't** add background grids, dot patterns, cyan/purple neon glows, or gradient accent stripes anywhere in the UI.
- **Don't** place floating pill eyebrows or kickers above headlines; use structural plaque register bars integrated into borders when metadata is needed.
- **Don't** nest bordered cards inside bordered cards or add decorative `box-shadow` elevation to flat ledger rows.
- **Don't** use em dashes (`—`), fabricated statistics, invented client testimonials, or generic buzzwords (`seamless`, `robust`, `revolutionary`).
- **Don't** mix DACH legal terms (`Impressum`, `Wahlärzte`, `§ 5 DDG`) into UK or Ireland bundles.
