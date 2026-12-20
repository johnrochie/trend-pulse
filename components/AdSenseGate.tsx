'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { hasCookieConsent } from '@/lib/consent';

const ADSENSE_CLIENT = 'ca-pub-9658578792001646';

export default function AdSenseGate() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    setShouldLoad(hasCookieConsent());
    const handler = () => setShouldLoad(hasCookieConsent());
    window.addEventListener('cookieConsentUpdated', handler);
    return () => window.removeEventListener('cookieConsentUpdated', handler);
  }, []);

  if (!shouldLoad) return null;

  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
