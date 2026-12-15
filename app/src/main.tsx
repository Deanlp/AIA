import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import { App } from './App.tsx';
import { AppStateProvider } from './AppState.tsx';
import { ToastProvider } from './components/CelebrationToast.tsx';
import { captureInviteFromUrl } from './lib/buddy.ts';

// Keep a buddy invite (?buddy=CODE) before the app moves to another screen.
captureInviteFromUrl();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <AppStateProvider>
        <div data-app-root>
          <App />
        </div>
      </AppStateProvider>
    </ToastProvider>
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' });
  });
}
