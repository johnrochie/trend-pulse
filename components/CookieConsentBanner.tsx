'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  clearAnalyticsCookies,
  readConsent,
  writeConsent,
  type ConsentState,
} from '@/lib/consent';

export default function CookieConsentBanner() {
  const [consent, setConsent] = useState<ConsentState | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setConsent(readConsent() ?? 'pending');
    setMounted(true);

    const sync = () => setConsent(readConsent() ?? 'pending');
    window.addEventListener('cookieConsentUpdated', sync);
    return () => window.removeEventListener('cookieConsentUpdated', sync);
  }, []);

  function handleAccept() {
    writeConsent('accepted');
    setConsent('accepted');
    window.dispatchEvent(new CustomEvent('cookieConsentUpdated'));
  }

  function handleReject() {
    writeConsent('rejected');
    clearAnalyticsCookies();
    setConsent('rejected');
    window.dispatchEvent(new CustomEvent('cookieConsentUpdated'));
  }

  if (!mounted) return null;

  return (
    <>
      {consent === 'pending' && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-0 left-0 right-0 z-50 bg-[#131A22] border-t border-[rgba(255,255,255,0.08)] md:max-h-[52px]"
        >
          <div className="max-w-7xl mx-auto px-3 md:px-6 py-2.5 md:py-0 md:h-[52px] flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-4">
            <p className="text-[#9CA8B7] text-[12px] md:text-[13px] leading-snug">
              We use analytics cookies to improve the site.{' '}
              <Link href="/privacy#cookies" className="text-[#3B82F6] hover:underline">
                Learn more
              </Link>
            </p>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={handleReject}
                className="flex-1 md:flex-none h-9 md:h-8 px-3 rounded-md text-[12px] font-medium text-[#C9D3DF] border border-[rgba(255,255,255,0.18)] hover:border-[rgba(255,255,255,0.28)] transition-colors"
              >
                Reject
              </button>
              <button
                onClick={handleAccept}
                className="flex-1 md:flex-none h-9 md:h-8 px-3 rounded-md text-[12px] font-semibold bg-[#F4F6F8] text-[#0B0F14] hover:bg-white transition-colors"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
