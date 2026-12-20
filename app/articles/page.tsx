import { Metadata } from 'next';
import AllArticlesComponent from '@/components/AllArticlesComponent';
import { getStoryCards } from '@/lib/rss-feed';
import { capTitle } from '@/lib/text';

export const metadata: Metadata = {
  title: capTitle('All Stories | Curated News from Publisher Feeds - Trend Pulse'),
  description:
    'Browse the latest curated stories across Technology, Business, Finance, Science, Health, Entertainment, and Lifestyle. Each headline links to the original publisher.',
  alternates: { canonical: '/articles' },
};

export const dynamic = 'force-static';

export default function AllArticlesPage() {
  const stories = getStoryCards();
  const categoryCount = new Set(stories.map((story) => story.category).filter(Boolean)).size;

  return (
    <div className="min-h-screen bg-[#0B0F14] py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">All Stories</h1>
          <p className="text-gray-400 text-lg max-w-3xl mx-auto">
            Browse {stories.length} curated stories across {categoryCount} categories.
            Each headline opens the original publisher.
          </p>
        </div>

        <AllArticlesComponent initialArticles={stories} />
      </div>
    </div>
  );
}
