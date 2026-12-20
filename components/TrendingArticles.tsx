'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import { useEffect, useState } from 'react';
import ArticleImage from '@/components/ArticleImage';
import CategoryBadge from '@/components/CategoryBadge';
import { cleanTitle, formatReadTime, stripMarkdownNoise, titleCaseCategory } from '@/lib/text';

interface Article {
  id: number | string;
  title: string;
  excerpt: string;
  content?: string;
  category: string;
  readTime: string;
  views: number;
  trendingScore: number;
  tags: string[];
  publishedAt: string;
  publishedAtSite: string;
  color: string;
  breaking?: boolean;
  url: string;
  imageUrl: string;
  ogImage?: string;
  sourceName: string;
  slug: string;
  type?: string;
}

function formatDate(iso: string) {
  try {
    return format(parseISO(iso), 'MMM d, yyyy');
  } catch {
    return '';
  }
}

export default function TrendingArticles({
  excludeSlugs = [],
}: {
  excludeSlugs?: string[];
}) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const excluded = new Set(excludeSlugs);

  useEffect(() => {
    let mounted = true;

    const fetchArticles = async () => {
      try {
        setLoading(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch('/api/articles?limit=50', {
          signal: controller.signal,
          headers: { 'Cache-Control': 'no-cache' },
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        if (mounted && data.success && data.data && data.data.length > 0) {
          const transformedArticles = data.data
            .filter(
              (article: { type?: string; slug?: string }) =>
                article.type !== 'daily-digest' && !article.slug?.startsWith('daily-digest-')
            )
            .filter((article: { slug?: string }) => !excluded.has(article.slug || ''))
            .map((article: any, index: number) => ({
              id: article.id || index + 1,
              title: article.title || 'Untitled Article',
              excerpt: stripMarkdownNoise(
                article.excerpt || article.content?.substring(0, 200) || 'No excerpt available'
              ),
              content: article.content || '',
              category: titleCaseCategory(article.category),
              readTime: article.readTime || '5 min',
              views: article.views || 0,
              trendingScore: article.trendingScore || 0,
              tags: article.tags || [article.category || 'News'],
              publishedAt: article.publishedAt || new Date().toISOString(),
              publishedAtSite: article.publishedAtSite || new Date().toISOString(),
              color: article.color || '',
              url: article.url || '#',
              imageUrl: article.imageUrl || '',
              ogImage: article.ogImage || '',
              sourceName: article.sourceName || 'Trend Pulse',
              slug:
                article.slug ||
                article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
              type: article.type,
            }));

          setArticles(transformedArticles);
        }
      } catch (err) {
        console.error('Error fetching articles:', err);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchArticles();

    return () => {
      mounted = false;
    };
  }, [excludeSlugs.join('|')]);

  return (
    <section className="pt-2 pb-16 bg-[#0B0F14]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-space text-[22px] md:text-[24px] font-bold text-[#F4F6F8]"
          >
            Latest News
          </motion.h2>
          <p className="text-[14px] text-[#9CA8B7] mt-1">
            {loading ? 'Loading articles…' : 'Automated summaries of the latest stories'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((article, index) => (
            <motion.article
              key={article.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(0.05 * index, 0.3) }}
              className="group"
            >
              <div className="bg-[#131A22] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.18)] rounded-xl overflow-hidden transition-all h-full">
                <div className="relative h-48 w-full overflow-hidden bg-[#131A22]">
                  <ArticleImage
                    article={article}
                    width={400}
                    height={225}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute top-3 left-3">
                    <CategoryBadge category={article.category} />
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-space text-[17px] md:text-[18px] font-semibold leading-[1.3] text-[#F4F6F8] mb-2 group-hover:text-[#93C5FD] transition-colors line-clamp-3">
                    <Link href={`/article/${article.slug}`}>
                      {cleanTitle(article.title, article.sourceName)}
                    </Link>
                  </h3>

                  <p className="text-[#9CA8B7] text-[14px] leading-[1.5] mb-4 line-clamp-3">
                    {article.excerpt}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium text-[#6B7888] tabular-nums">
                    {article.sourceName && <span>{article.sourceName}</span>}
                    {article.sourceName && <span aria-hidden="true">·</span>}
                    <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                    {formatReadTime(article.readTime) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{formatReadTime(article.readTime)}</span>
                      </>
                    )}
                    {article.trendingScore > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Trend {article.trendingScore}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
