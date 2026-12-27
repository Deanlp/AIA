import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import { App } from './App.tsx';
import { AppStateProvider } from './AppState.tsx';
import { BadgeCelebrationLayer } from './components/BadgeCelebration.tsx';
import { ToastProvider } from './components/CelebrationToast.tsx';
import { captureInviteFromUrl } from './lib/buddy.ts';
import { REFRESH_SAVED_WEEKS } from './lib/week-cache.ts';

// Keep a buddy invite (?buddy=CODE) before the app moves to another screen.
captureInviteFromUrl();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <AppStateProvider>
        <div data-app-root>
          <App />
        </div>
        <BadgeCelebrationLayer />
      </AppStateProvider>
    </ToastProvider>
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const worker = navigator.serviceWorker;
  const refreshSaved = () => worker.controller?.postMessage(REFRESH_SAVED_WEEKS);
  const reconnect = () => {
    // A failed update is normal when offline; keep the controlling app usable.
    void worker.getRegistration().then((registration) => registration?.update()).catch(() => undefined);
    refreshSaved();
  };
  worker.addEventListener('controllerchange', refreshSaved);
  window.addEventListener('online', reconnect);
  window.addEventListener('load', () => {
    void worker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => undefined);
    refreshSaved();
  });
}
