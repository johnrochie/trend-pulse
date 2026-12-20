import type { Metadata } from 'next';
import Hero from '@/components/Hero';
import TrendingArticles from '@/components/TrendingArticles';
import DailyDigestSection from '@/components/DailyDigestSection';
import FeaturesSection from '@/components/FeaturesSection';
import NewsletterSignup from '@/components/NewsletterSignup';
import { generateAiFaqSchema } from '@/lib/ai-search';
import { fetchArticles } from '@/lib/articles-api';
import { getStoryCards } from '@/lib/rss-feed';
import { generateWebsiteSchema, serializeJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export const dynamic = 'force-static';

export default async function Home() {
  const stories = getStoryCards();
  const featuredArticles = stories.slice(0, 4);
  const featuredIds = new Set(featuredArticles.map((article) => article.id));
  const latestStories = stories.filter((article) => !featuredIds.has(article.id)).slice(0, 24);

  const digestResponse = await fetchArticles({ type: 'daily-digest', limit: 1 });
  const latestDigest =
    digestResponse.success && digestResponse.data?.length ? digestResponse.data[0] : null;

  const structuredData = generateWebsiteSchema();
  const aiFaqSchema = generateAiFaqSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aiFaqSchema) }}
      />

      <Hero featuredArticles={featuredArticles} />
      <TrendingArticles articles={latestStories} />
      <DailyDigestSection digest={latestDigest} />
      <FeaturesSection />
      <NewsletterSignup />
    </>
  );
}
