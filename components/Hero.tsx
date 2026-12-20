'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import ArticleImage from '@/components/ArticleImage';
import CategoryBar from '@/components/CategoryBar';
import CategoryBadge from '@/components/CategoryBadge';
import { cleanTitle, formatReadTime, stripMarkdownNoise } from '@/lib/text';

interface Article {
  id: number | string;
  title: string;
  excerpt?: string;
  category: string;
  publishedAt: string;
  slug: string;
  imageUrl?: string;
  ogImage?: string;
  sourceName?: string;
  readTime?: string;
}

interface HeroProps {
  featuredArticles?: Article[];
}

function formatDate(iso: string) {
  try {
    return format(parseISO(iso), 'MMM d, yyyy');
  } catch {
    return '';
  }
}

export default function Hero({ featuredArticles = [] }: HeroProps) {
  const featured = featuredArticles[0];
  const secondary = featuredArticles.slice(1, 4);
  const hasArticles = Boolean(featured);

  return (
    <section className="bg-[#0B0F14]">
      <h1 className="sr-only">Trend Pulse — Real-time news and trend analysis</h1>
      <CategoryBar activeSlug="" />

      {hasArticles && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2"
            >
              <Link href={`/article/${featured.slug}`} className="group block h-full">
                <div className="relative h-64 sm:h-80 lg:h-[420px] rounded-2xl overflow-hidden bg-[#131A22] border border-[rgba(255,255,255,0.08)]">
                  <ArticleImage
                    article={featured}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    priority
                  />
                  <div className="absolute inset-0 hero-scrim" />

                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                    <CategoryBadge category={featured.category} className="mb-3" />
                    <h2 className="font-space text-[22px] md:text-[30px] font-bold leading-[1.18] text-[#F4F6F8] mb-2 group-hover:text-[#93C5FD] transition-colors line-clamp-3">
                      {cleanTitle(featured.title, featured.sourceName)}
                    </h2>
                    {featured.excerpt && (
                      <p className="text-[#9CA8B7] text-[14px] leading-[1.5] line-clamp-3 mb-3 hidden sm:block">
                        {stripMarkdownNoise(featured.excerpt)}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium text-[#9CA8B7] tabular-nums">
                      {featured.sourceName && <span>{featured.sourceName}</span>}
                      {featured.sourceName && <span aria-hidden="true">·</span>}
                      <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time>
                      {formatReadTime(featured.readTime) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{formatReadTime(featured.readTime)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="flex flex-col gap-3"
            >
              {secondary.map((article) => (
                <Link
                  key={article.id}
                  href={`/article/${article.slug}`}
                  className="group flex gap-3 bg-[#131A22] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.18)] rounded-xl overflow-hidden transition-all"
                >
                  <div className="relative w-28 flex-shrink-0 min-h-[96px] bg-[#131A22]">
                    <ArticleImage
                      article={article}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="112px"
                    />
                  </div>
                  <div className="py-3 pr-3 flex flex-col justify-between min-w-0">
                    <div>
                      <CategoryBadge category={article.category} className="mb-1.5" />
                      <h3 className="font-space text-[15px] md:text-[16px] font-semibold leading-[1.35] text-[#F4F6F8] group-hover:text-[#93C5FD] transition-colors line-clamp-3">
                        {cleanTitle(article.title, article.sourceName)}
                      </h3>
                    </div>
                    <p className="text-[12px] font-medium text-[#6B7888] mt-1 tabular-nums">
                      {article.sourceName ? `${article.sourceName} · ` : ''}
                      {formatDate(article.publishedAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </motion.div>
          </div>
        </div>
      )}

      {!hasArticles && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-[#6B7888]">Loading latest news…</p>
        </div>
      )}
    </section>
  );
}
