export const CONSENT_KEY = 'trendpulse-cookie-consent';

export type ConsentState = 'pending' | 'accepted' | 'rejected';

export function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(CONSENT_KEY);
  return stored === 'accepted' || stored === 'rejected' ? stored : null;
}

export function hasAnalyticsConsent(): boolean {
  return readConsent() === 'accepted';
}

/** Ads and analytics share the same cookie-consent accept/reject choice. */
export function hasCookieConsent(): boolean {
  return readConsent() === 'accepted';
}

export function writeConsent(value: 'accepted' | 'rejected') {
  localStorage.setItem(CONSENT_KEY, value);
}

export function clearConsent() {
  localStorage.removeItem(CONSENT_KEY);
}

/** Remove GA cookies left behind after analytics consent is withdrawn. */
export function clearAnalyticsCookies() {
  if (typeof document === 'undefined') return;

  const names = document.cookie
    .split(';')
    .map((part) => part.split('=')[0]?.trim())
    .filter((name): name is string => Boolean(name))
    .filter(
      (name) =>
        name === '_ga' ||
        name === '_gid' ||
        name.startsWith('_ga_') ||
        name.startsWith('_gat')
    );

  const hostname = window.location.hostname;
  const domains = Array.from(
    new Set([
      undefined,
      hostname,
      hostname.startsWith('www.') ? hostname.slice(4) : hostname,
      '.trendpulse.life',
      'www.trendpulse.life',
      'trendpulse.life',
    ])
  );

  for (const name of names) {
    for (const domain of domains) {
      const domainAttr = domain ? `; domain=${domain}` : '';
      document.cookie = `${name}=; Max-Age=0; path=/${domainAttr}`;
    }
  }

  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === 'function') {
    gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
    });
  }
}
