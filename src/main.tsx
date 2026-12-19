import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initConsentModeDefault } from './utils/consentManager.ts';

// Guarantee Google Consent Mode v2 default-denied state before any component mounts
initConsentModeDefault();

// Render immediately. App loads the jurisdiction bundle in a useEffect, so a
// non-DACH visitor never waits on a dynamic import before the first paint.
const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
