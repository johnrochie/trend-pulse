import type { Metadata } from 'next';
import Hero from '@/components/Hero';
import TrendingArticles from '@/components/TrendingArticles';
import DailyDigestSection from '@/components/DailyDigestSection';
import FeaturesSection from '@/components/FeaturesSection';
import NewsletterSignup from '@/components/NewsletterSignup';
import { generateAiFaqSchema } from '@/lib/ai-search';
import { fetchArticles } from '@/lib/articles-api';
import { generateWebsiteSchema, serializeJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

// Regenerate every 5 minutes so new articles appear promptly after each automation run
export const revalidate = 300;

export default async function Home() {
  // Fetch articles for Hero featured section + count
  const response = await fetchArticles({ limit: 100 });
  const allItems = response.success && response.data ? response.data : [];
  const articles = allItems.filter(
    (a: { type?: string; slug?: string }) =>
      a.type !== 'daily-digest' && !a.slug?.startsWith('daily-digest-')
  );
  // Top 4 most recent for the hero featured section
  const featuredArticles = articles.slice(0, 4);
  const featuredSlugs = featuredArticles.map((article) => article.slug);
  const structuredData = generateWebsiteSchema();
  const aiFaqSchema = generateAiFaqSchema();

  return (
    <>
      {/* Single WebSite schema for the homepage */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />

      {/* AI search optimized FAQ schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aiFaqSchema) }}
      />

      <Hero featuredArticles={featuredArticles} />
      <TrendingArticles excludeSlugs={featuredSlugs} />
      <DailyDigestSection />
      <FeaturesSection />
      <NewsletterSignup />
    </>
  );
}
