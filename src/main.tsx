import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './styles.css';

const rootElement = document.getElementById('root');

function showBootError(message: string) {
  if (!rootElement) {
    return;
  }

  rootElement.innerHTML = `
    <div class="boot-error" data-testid="boot-error">
      <div class="boot-error-card">
        <h1>Startup failed</h1>
        <p>${message}</p>
        <p>Try refreshing once. If this is on a phone, the device may not support the current 3D mode.</p>
      </div>
    </div>
  `;
}

if (import.meta.env.PROD) {
  registerSW({ immediate: true });
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
    .catch(() => {
      // Ignore cleanup failures in local development.
    });
}

window.addEventListener('error', (event) => {
  if (String(event.message || '').includes('WebGL')) {
    showBootError('3D rendering is not available in this browser.');
  }
});

window.addEventListener('unhandledrejection', (event) => {
  if (String(event.reason || '').includes('WebGL')) {
    showBootError('3D rendering is not available in this browser.');
  }
});

try {
  ReactDOM.createRoot(rootElement!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown startup error.';
  showBootError(message);
}
