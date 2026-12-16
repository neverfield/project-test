import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { localStorageService } from './core/local-storage/localStorageService';

try {
  localStorageService.testLocalStorage();
} catch (error) {
  console.warn('localStorage availability check failed:', error);
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
