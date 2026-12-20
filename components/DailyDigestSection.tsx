import Link from 'next/link';
import { Calendar, Newspaper, Zap, ArrowRight } from 'lucide-react';
import ArticleImage from '@/components/ArticleImage';
import { formatUtcWeekdayDate } from '@/lib/datetime';
import { stripMarkdown } from '@/lib/text';

interface DailyDigest {
  id: string | number;
  title: string;
  excerpt: string;
  content?: string;
  publishedAt: string;
  slug: string;
  imageUrl?: string;
  category?: string;
}

export default function DailyDigestSection({
  digest,
}: {
  digest?: DailyDigest | null;
}) {
  if (!digest) return null;

  const formattedDate = formatUtcWeekdayDate(digest.publishedAt);
  const dateSlug = digest.slug.replace('daily-digest-', '');

  return (
    <section className="py-16 bg-[#0B0F14]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600">
              <Newspaper className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold">Daily Digest Archive</h2>
              <p className="text-gray-400 mt-2">Previously published automated summaries</p>
            </div>
          </div>

          <Link
            href="/daily-digest"
            className="hidden md:flex items-center space-x-2 text-purple-400 hover:text-purple-300 transition-colors"
          >
            <span>View All Digests</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl overflow-hidden border border-gray-700">
          <div className="md:flex">
            <div className="md:w-2/5 relative h-64 md:h-auto min-h-[16rem]">
              <ArticleImage
                article={digest}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:bg-gradient-to-r md:from-black/60 md:to-transparent" />
              <div className="absolute top-4 left-4">
                <span className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold flex items-center space-x-2">
                  <Zap className="w-4 h-4" />
                  <span>Archived digest</span>
                </span>
              </div>
            </div>

            <div className="md:w-3/5 p-8">
              <div className="flex flex-wrap items-center gap-4 text-gray-400 mb-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>{formattedDate}</span>
                </div>
              </div>

              <h3 className="text-2xl md:text-3xl font-bold mb-4">{digest.title}</h3>
              <p className="text-gray-300 mb-6">{stripMarkdown(digest.excerpt)}</p>

              <Link
                href={`/daily-digest/${dateSlug}`}
                className="inline-flex py-3 px-6 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold text-center hover:opacity-90 transition-opacity"
              >
                Read Full Digest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
