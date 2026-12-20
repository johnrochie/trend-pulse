import feedJson from '@/data/rss-feed.json';

export const RSS_CATEGORIES = [
  'Technology',
  'Business',
  'Finance',
  'Science',
  'Health',
  'Entertainment',
  'Lifestyle',
] as const;

export type RssCategory = (typeof RSS_CATEGORIES)[number];

export interface RssItem {
  id: string;
  title: string;
  excerpt: string;
  url: string;
  source: string;
  category: RssCategory | string;
  publishedAt: string;
  imageUrl?: string;
}

export interface RssFeed {
  updatedAt: string;
  feedCount: number;
  itemCount: number;
  items: RssItem[];
}

export interface StoryCard {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  url: string;
  imageUrl: string;
  sourceName: string;
  slug: string;
}

const feed = feedJson as RssFeed;

export function getRssFeed(): RssFeed {
  return feed;
}

export function getRssItems(options: { category?: string; limit?: number } = {}): RssItem[] {
  const { category, limit } = options;
  let items = Array.isArray(feed.items) ? [...feed.items] : [];
  if (category) {
    const needle = category.trim().toLowerCase();
    items = items.filter((item) => (item.category || '').toLowerCase() === needle);
  }
  if (typeof limit === 'number') items = items.slice(0, limit);
  return items;
}

export function toStoryCard(item: RssItem): StoryCard {
  return {
    id: item.id,
    title: item.title,
    excerpt: item.excerpt,
    category: item.category,
    publishedAt: item.publishedAt,
    url: item.url,
    imageUrl: item.imageUrl || '',
    sourceName: item.source,
    slug: item.id,
  };
}

export function getStoryCards(options: { category?: string; limit?: number } = {}): StoryCard[] {
  return getRssItems(options).map(toStoryCard);
}
