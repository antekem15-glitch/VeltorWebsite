import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initConsentModeDefault } from './utils/consentManager.ts';
import { resolveInitialJurisdiction } from './utils/detectJurisdiction.ts';
import { loadJurisdictionContent } from './i18n/loadContent.ts';

// Guarantee Google Consent Mode v2 default-denied state before any component mounts
initConsentModeDefault();

async function bootstrap() {
  const initialPathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const initialJurisdiction = resolveInitialJurisdiction(initialPathname);
  try {
    await loadJurisdictionContent(initialJurisdiction);
  } catch {
    // Fallback to bundled DACH content if chunk fetch fails offline
  }

  const rootEl = document.getElementById('root');
  if (rootEl) {
    createRoot(rootEl).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  }
}

void bootstrap();
