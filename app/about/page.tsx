import React from 'react';
import { Metadata } from 'next';
import PageTemplate from '@/components/PageTemplate';

export const metadata: Metadata = {
  title: 'About Trend Pulse',
  description: 'Trend Pulse is an automated news aggregator and summary service',
  alternates: { canonical: '/about' },
};

import { getPage } from '@/lib/api';

async function getPageContent() {
  try {
    const result = await getPage('about');
    return result.data;
  } catch (error) {
    // Fallback content
    return {
      title: 'About Trend Pulse',
      content: `# About Trend Pulse

Trend Pulse is an automated news aggregator and summary service. It helps you keep up with publicly reported stories across technology, business, finance, science, health, entertainment, and lifestyle.

## Our Mission

Staying informed shouldn't mean opening dozens of outlets. Trend Pulse collects breaking stories from established news sources and publishes automated summaries: what happened, why it matters, and where to read the original reporting.

## How We Work

### 1. Source monitoring
The automation pipeline watches established news sources across the coverage categories and identifies emerging stories.

### 2. Automated summaries
Each article on Trend Pulse is written by an automated system using the original reporting as source material. The summary adds structure — key facts, context, and takeaways — and is not original reporting. Trend Pulse does not maintain a newsroom of staff reporters, and articles are not reviewed by a human editorial team before publication.

### 3. Rapid publishing
Because the process is automated, summaries can go live shortly after a source story is detected.

### 4. Source attribution
Every article links back to the original reporting it's based on, so you can always read the primary source.

## Contact Us

Have questions or feedback? [Contact us](/contact) via our form.

*Last updated: December 2026*`
    };
  }
}

export default async function AboutPage() {
  const page = await getPageContent();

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
