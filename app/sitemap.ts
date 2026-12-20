import { MetadataRoute } from 'next'
import { fetchArticles } from '@/lib/articles-api'
import { getRssFeed } from '@/lib/rss-feed'
import { tagToSlug } from '@/lib/tag-utils'
import { config } from '@/lib/config'

export const dynamic = 'force-static'

const MIN_TOPIC_ARTICLES = 5

function parseTimestamp(value?: string): Date | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function latestTimestamp(values: Array<string | undefined>): Date | undefined {
  const dates = values
    .map(parseTimestamp)
    .filter((date): date is Date => Boolean(date))
  if (!dates.length) return undefined
  return new Date(Math.max(...dates.map((date) => date.getTime())))
}

function isDigest(article: { slug?: string; type?: string }): boolean {
  return article.type === 'daily-digest' || Boolean(article.slug?.startsWith('daily-digest-'))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = config.site.url

  let articlePages: MetadataRoute.Sitemap = []
  let digestPages: MetadataRoute.Sitemap = []
  let topicPages: MetadataRoute.Sitemap = []
  let latestContent: Date | undefined = parseTimestamp(getRssFeed().updatedAt)
  let latestArticle: Date | undefined
  let latestDigest: Date | undefined

  try {
    const rssUpdated = parseTimestamp(getRssFeed().updatedAt)
    const res = await fetchArticles({ limit: 500 })
    if (res.success && res.data?.length) {
      const articles = res.data.filter((article) => !isDigest(article))
      const digests = res.data.filter((article) => isDigest(article))

      latestArticle = latestTimestamp(
        articles.flatMap((article) => [article.updatedAt, article.publishedAt])
      )
      latestDigest = latestTimestamp(
        digests.flatMap((article) => [article.updatedAt, article.publishedAt])
      )
      latestContent = latestTimestamp([
        rssUpdated?.toISOString(),
        latestArticle?.toISOString(),
        latestDigest?.toISOString(),
      ])

      articlePages = articles.map((article) => ({
        url: `${baseUrl}/article/${article.slug}`,
        lastModified: parseTimestamp(article.updatedAt) || parseTimestamp(article.publishedAt),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }))

      digestPages = digests.map((article) => {
        const date = article.slug.replace('daily-digest-', '')
        return {
          url: `${baseUrl}/daily-digest/${date}`,
          lastModified: parseTimestamp(article.updatedAt) || parseTimestamp(article.publishedAt),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }
      })

      const tagCounts = new Map<string, { count: number; lastModified?: Date }>()
      for (const article of articles) {
        if (!Array.isArray(article.tags)) continue
        const articleDate = parseTimestamp(article.updatedAt) || parseTimestamp(article.publishedAt)
        const seen = new Set<string>()
        for (const tag of article.tags) {
          const slug = tagToSlug(tag)
          if (!slug || seen.has(slug)) continue
          seen.add(slug)
          const existing = tagCounts.get(slug)
          const lastModified =
            articleDate && existing?.lastModified
              ? new Date(Math.max(articleDate.getTime(), existing.lastModified.getTime()))
              : articleDate || existing?.lastModified
          tagCounts.set(slug, {
            count: (existing?.count || 0) + 1,
            lastModified,
          })
        }
      }

      topicPages = [
        {
          url: `${baseUrl}/topic`,
          lastModified: latestArticle,
          changeFrequency: 'daily' as const,
          priority: 0.7,
        },
        ...Array.from(tagCounts.entries())
          .filter(([, meta]) => meta.count >= MIN_TOPIC_ARTICLES)
          .map(([slug, meta]) => ({
            url: `${baseUrl}/topic/${slug}`,
            lastModified: meta.lastModified,
            changeFrequency: 'weekly' as const,
            priority: 0.6,
          })),
      ]
    }
  } catch {
    // ignore
  }

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: latestContent,
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: latestContent,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/articles`,
      lastModified: latestArticle,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/quiz`,
      lastModified: latestContent,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/daily-digest`,
      lastModified: latestDigest,
      changeFrequency: 'daily' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: latestContent,
      changeFrequency: 'yearly' as const,
      priority: 0.4,
    },
  ]

  return [...staticPages, ...articlePages, ...digestPages, ...topicPages]
}
