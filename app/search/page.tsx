import { Metadata } from 'next';
import SearchClient from './SearchClient';
import { getStoryCards } from '@/lib/rss-feed';
import { capTitle } from '@/lib/text';

const noIndexFollow = { index: false, follow: true } as const;

export const metadata: Metadata = {
  title: capTitle('Search Stories | Trend Pulse'),
  description: 'Search curated Trend Pulse stories from publisher RSS and Atom feeds.',
  alternates: { canonical: '/search' },
  robots: noIndexFollow,
};

export const dynamic = 'force-static';

export default function SearchPage() {
  return <SearchClient items={getStoryCards()} />;
}
