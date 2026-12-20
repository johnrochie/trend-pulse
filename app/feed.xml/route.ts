import { NextResponse } from 'next/server';
import { getRssFeed } from '@/lib/rss-feed';
import { config } from '@/lib/config';
import { stripMarkdown } from '@/lib/text';

export const dynamic = 'force-static';

export async function GET() {
  const baseUrl = config.site.url;
  const feed = getRssFeed();
  const articles = feed.items || [];
  const lastBuild = feed.updatedAt ? new Date(feed.updatedAt).toUTCString() : new Date().toUTCString();

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(config.site.name)}</title>
    <link>${baseUrl}</link>
    <description>${escapeXml(config.site.description)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
    ${articles
      .map(
        (a) => `
    <item>
      <title>${escapeXml(stripMarkdown(a.title))}</title>
      <link>${escapeXml(a.url)}</link>
      <description>${escapeXml(stripMarkdown(a.excerpt || ''))}</description>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
      <guid isPermaLink="true">${escapeXml(a.url)}</guid>
      <source url="${escapeXml(a.url)}">${escapeXml(a.source)}</source>
      <category>${escapeXml(a.category)}</category>
    </item>`
      )
      .join('')}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=1800',
    },
  });
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
