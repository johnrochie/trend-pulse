'use client';

import { motion } from 'framer-motion';
import ArticleImage from '@/components/ArticleImage';
import CategoryBadge from '@/components/CategoryBadge';
import { formatUtcDate } from '@/lib/datetime';
import type { StoryCard } from '@/lib/rss-feed';
import { cleanTitle, stripMarkdown } from '@/lib/text';

export default function TrendingArticles({
  articles = [],
}: {
  articles?: StoryCard[];
}) {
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
            Curated headlines from publisher RSS and Atom feeds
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
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-[#131A22] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.18)] rounded-xl overflow-hidden transition-all h-full"
              >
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
                    {cleanTitle(article.title, article.sourceName)}
                  </h3>

                  <p className="text-[#9CA8B7] text-[14px] leading-[1.5] mb-4 line-clamp-3">
                    {stripMarkdown(article.excerpt)}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium text-[#6B7888] tabular-nums">
                    {article.sourceName && <span>{article.sourceName}</span>}
                    {article.sourceName && <span aria-hidden="true">·</span>}
                    <time dateTime={article.publishedAt}>{formatUtcDate(article.publishedAt)}</time>
                  </div>
                </div>
              </a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
