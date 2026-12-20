import React from 'react';
import { Metadata } from 'next';
import PageTemplate from '@/components/PageTemplate';
import { readCmsPage } from '@/lib/pages';

export const metadata: Metadata = {
  title: 'About Trend Pulse',
  description: 'Trend Pulse is a curated news aggregator powered by publisher RSS and Atom feeds',
  alternates: { canonical: '/about' },
};

export const dynamic = 'force-static';

export default function AboutPage() {
  const page = readCmsPage('about', {
    title: 'About Trend Pulse',
    content: `# About Trend Pulse

Trend Pulse is a curated news aggregator. It collects publicly reported stories from established publishers across technology, business, finance, science, health, entertainment, and lifestyle, then links readers to the original coverage.`,
  });

  return (
    <PageTemplate
      title={page.title || 'About Trend Pulse'}
      content={page.content || ''}
      showStats={true}
      ctaText="Back to Home"
      ctaLink="/"
    />
  );
}
