import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './demo/App';
import { PinGate } from './shared/PinGate';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element not found');

createRoot(rootEl).render(
  <StrictMode>
    <PinGate>
      <App />
    </PinGate>
  </StrictMode>,
);
