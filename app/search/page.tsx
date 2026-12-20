import { Metadata } from 'next';
import SearchClient from './SearchClient';
import { capTitle, stripMarkdown } from '@/lib/text';

type Props = { searchParams: Promise<{ q?: string }> };

const noIndexFollow = { index: false, follow: true } as const;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  if (q?.trim()) {
    const query = stripMarkdown(q);
    return {
      title: capTitle(`Search results for "${query}" | Trend Pulse`),
      description: `Search results for "${query}" - find news articles and analysis on Trend Pulse.`,
      alternates: { canonical: '/search' },
      robots: noIndexFollow,
    };
  }
  return {
    title: capTitle('Search Articles | Trend Pulse'),
    description: 'Search our archive of news articles, daily digests, and trend analysis.',
    alternates: { canonical: '/search' },
    robots: noIndexFollow,
  };
}

export default function SearchPage() {
  return <SearchClient />;
}
