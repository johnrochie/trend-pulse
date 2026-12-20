'use client';

import { clearAnalyticsCookies, clearConsent } from '@/lib/consent';

export default function CookiePreferencesLink({
  className = 'text-sm text-gray-400 hover:text-white transition-colors',
}: {
  className?: string;
}) {
  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      clearConsent();
      clearAnalyticsCookies();
      window.dispatchEvent(new CustomEvent('cookieConsentUpdated'));
      window.location.reload();
    }
  }

  return (
    <a
      href="/privacy#cookies"
      onClick={handleClick}
      className={className}
    >
      Cookie preferences
    </a>
  );
}
