import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initConsentModeDefault } from './utils/consentManager.ts';

// Guarantee Google Consent Mode v2 default-denied state before any component mounts
initConsentModeDefault();

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
