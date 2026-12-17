export const MWC_BUTTON_URL =
  'https://unpkg.com/@material/mwc-button@0.6.0/mwc-button.js?module';

const inflightLoads = new Map<string, Promise<void>>();

export function loadCustomElementModule(
  url: string,
  tagName: string
): Promise<void> {
  if (
    typeof window !== 'undefined' &&
    typeof window.customElements !== 'undefined' &&
    window.customElements.get(tagName)
  ) {
    return Promise.resolve();
  }

  const existing = inflightLoads.get(url);
  if (existing) {
    return existing;
  }

  const promise = new Promise<void>((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('Document is unavailable'));
      return;
    }

    const script = document.createElement('script');
    script.type = 'module';
    script.src = url;
    script.async = true;

    const cleanup = () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
    };

    const handleLoad = () => {
      cleanup();
      resolve();
    };

    const handleError = () => {
      cleanup();
      script.remove();
      inflightLoads.delete(url);
      reject(new Error(`Failed to load custom element script: ${url}`));
    };

    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);
    document.head.appendChild(script);
  });

  inflightLoads.set(url, promise);
  return promise;
}

export function resetLazyElementLoaderForTests(): void {
  inflightLoads.clear();
}
