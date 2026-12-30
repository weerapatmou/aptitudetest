import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './demo/App';
import { GateCard } from './shared/GateCard';
import { PinGate } from './shared/PinGate';
import { isCloudConfigured } from './shared/sync/config';

// Google sign-in + cloud sync once Firebase is configured (VITE_FIREBASE_*);
// until then the PIN gate, so the site keeps working while it's being set up.
const AuthGate = lazy(() => import('./shared/AuthGate'));

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element not found');

createRoot(rootEl).render(
  <StrictMode>
    {isCloudConfigured() ? (
      <Suspense fallback={<GateCard pose="think" title="กำลังโหลด…" />}>
        <AuthGate>
          <App />
        </AuthGate>
      </Suspense>
    ) : (
      <PinGate>
        <App />
      </PinGate>
    )}
  </StrictMode>,
);
