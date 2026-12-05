const DEFAULT_NEUTRAL_SITE = 'https://www.weather.com';

/**
 * Immediately replaces the current history entry with a neutral site
 * so pressing the browser Back button does not return to this app.
 */
export function triggerQuickExit(): void {
  const target = import.meta.env.VITE_QUICK_EXIT_URL || DEFAULT_NEUTRAL_SITE;
  try {
    window.sessionStorage.clear();
  } catch {
    // Ignore storage errors in restricted modes
  }
  window.location.replace(target);
}
