export async function logEvent(
  name: string,
  params?: Record<string, string | number | boolean | null | undefined>
): Promise<void> {
  try {
    const cleanParams: Record<string, string | number | boolean> = {};
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null) {
          cleanParams[k] = typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? v : String(v);
        }
      }
    }
    const w = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      posthog?: { capture?: (event: string, props?: Record<string, unknown>) => void };
    };
    if (typeof w.gtag === 'function') {
      w.gtag('event', name, cleanParams);
    }
    if (typeof w.posthog?.capture === 'function') {
      w.posthog.capture(name, cleanParams);
    }
    if (import.meta.env.DEV) {
      console.debug('[analytics]', name, cleanParams);
    }
  } catch {
  }
}
