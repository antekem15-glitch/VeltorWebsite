export interface OnboardingClientPreset {
  firstName: string;
  companyName: string;
  lang: 'de' | 'en';
  primaryMarket?: 'at' | 'de' | 'ch' | 'uk' | 'ie' | 'us';
  industryHint?: string;
}

/**
 * Optional per-client personal greeting presets (identical pattern to src/data/audits.ts).
 * NOTE: Any client slug signed via `npm run onboarding:link -- <slug> [de|en]` works
 * automatically via HMAC verification even without being listed here.
 */
export const ONBOARDING_CLIENTS: Record<string, OnboardingClientPreset> = {
  demo: {
    firstName: 'Thomas',
    companyName: 'Muster Bau GmbH',
    lang: 'de',
    primaryMarket: 'at',
    industryHint: 'Bau, Handwerk & Energie',
  },
};
