#!/usr/bin/env node
/**
 * Trend Pulse RSS/Atom ingestion.
 * Zero API keys. Fetches configured publisher feeds, sanitizes items,
 * and writes data/rss-feed.json for the static site.
 */

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'config', 'rss-feeds.json');
const OUTPUT_PATH = path.join(ROOT, 'data', 'rss-feed.json');

const USER_AGENT =
  'Mozilla/5.0 (compatible; TrendPulseRSS/1.0; +https://www.trendpulse.life)';

const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'fbclid',
  'gclid',
  'mc_cid',
  'mc_eid',
  'igshid',
  'ref',
  'ref_src',
  'at_medium',
  'at_campaign',
  'at_custom1',
  'at_custom2',
  'at_custom3',
  'at_custom4',
  'at_bbc_team',
]);

function decodeEntities(input) {
  if (!input) return '';
  return String(input)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function stripTags(input) {
  return decodeEntities(input)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/[*~`#>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanExcerpt(title, excerpt) {
  let text = (excerpt || '').trim();
  if (!text) return title;
  const needle = title.slice(0, Math.min(title.length, 28)).toLowerCase();
  const idx = needle ? text.toLowerCase().indexOf(needle) : -1;
  if (idx > 0 && idx < 120) text = text.slice(idx);
  if (text.toLowerCase().startsWith(title.toLowerCase())) {
    text = text.slice(title.length).replace(/^[\s:–—.…-]+/, '');
  }
  text = text
    .replace(/^APOD Science APOD\s+/i, '')
    .replace(/Today.?s APOD Archive Submissions Index Search Calendar RSS Education About Discuss APOD[^.]*\.?/i, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text || title;
}

function truncateAtWordBoundary(text, maxLength) {
  const clean = (text || '').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const truncated =
    lastSpace >= Math.floor(maxLength * 0.5) ? sliced.slice(0, lastSpace) : sliced;
  return truncated.replace(/[\s,;:–—-]+$/g, '').trim();
}

function innerXml(block, tagNames) {
  for (const tag of tagNames) {
    const re = new RegExp(
      `<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`,
      'i'
    );
    const match = block.match(re);
    if (match) return match[1];
  }
  return '';
}

function attr(block, tag, attrName) {
  const re = new RegExp(
    `<${tag}\\b[^>]*\\b${attrName}\\s*=\\s*["']([^"']+)["'][^>]*>`,
    'i'
  );
  const match = block.match(re);
  return match ? decodeEntities(match[1]).trim() : '';
}

function allAttrs(block, tag, attrName) {
  const re = new RegExp(
    `<${tag}\\b[^>]*\\b${attrName}\\s*=\\s*["']([^"']+)["'][^>]*>`,
    'gi'
  );
  const values = [];
  let match;
  while ((match = re.exec(block))) {
    values.push(decodeEntities(match[1]).trim());
  }
  return values;
}

function extractBlocks(xml, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>[\\s\\S]*?</${tag}>`, 'gi');
  return xml.match(re) || [];
}

function firstHttpsUrl(candidates) {
  for (const candidate of candidates) {
    const url = validateHttpsUrl(candidate);
    if (url) return url;
  }
  return undefined;
}

function validateHttpsUrl(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const parsed = new URL(decodeEntities(String(value)).trim());
    if (parsed.protocol !== 'https:') return null;
    if (!parsed.hostname) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function normalizeUrl(value) {
  const valid = validateHttpsUrl(value);
  if (!valid) return null;
  const parsed = new URL(valid);
  parsed.hash = '';
  parsed.hostname = parsed.hostname.toLowerCase();
  const kept = [];
  for (const [key, val] of parsed.searchParams.entries()) {
    if (!TRACKING_PARAMS.has(key.toLowerCase())) kept.push([key, val]);
  }
  parsed.search = '';
  for (const [key, val] of kept) parsed.searchParams.append(key, val);
  let normalized = parsed.toString();
  if (normalized.endsWith('/') && parsed.pathname !== '/') {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

function stableId(normalizedUrl) {
  return createHash('sha256').update(normalizedUrl).digest('hex').slice(0, 16);
}

function parseDate(value) {
  if (!value) return null;
  const decoded = stripTags(value);
  const date = new Date(decoded);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function extractImage(block) {
  const candidates = [
    ...allAttrs(block, 'media:content', 'url'),
    ...allAttrs(block, 'media:thumbnail', 'url'),
    attr(block, 'enclosure', 'url'),
    attr(block, 'image', 'href'),
  ];

  const enclosureType = attr(block, 'enclosure', 'type');
  if (enclosureType && !enclosureType.startsWith('image/') && candidates.includes(attr(block, 'enclosure', 'url'))) {
    // keep enclosure only when it looks like an image
  }

  const htmlSources = [
    innerXml(block, ['content:encoded', 'content', 'description', 'summary']),
  ];
  for (const html of htmlSources) {
    const img = html.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
    if (img) candidates.push(img[1]);
  }

  const enclosureUrl = attr(block, 'enclosure', 'url');
  if (enclosureUrl) {
    const type = attr(block, 'enclosure', 'type');
    if (!type || type.startsWith('image/') || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(enclosureUrl)) {
      candidates.unshift(enclosureUrl);
    }
  }

  return firstHttpsUrl(candidates);
}

function extractLink(block) {
  const rssLink = decodeEntities(innerXml(block, ['link'])).replace(/<[^>]+>/g, '').trim();
  if (rssLink.startsWith('https://')) return rssLink;

  const atomLinks = [...block.matchAll(/<link\b([^>]*)\/?>/gi)];
  let alternate = '';
  for (const match of atomLinks) {
    const attrs = match[1] || '';
    const href = (attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (!href) continue;
    const rel = ((attrs.match(/\brel\s*=\s*["']([^"']+)["']/i) || [])[1] || 'alternate').toLowerCase();
    if (rel === 'alternate' || rel === '') {
      alternate = decodeEntities(href);
      break;
    }
    if (!alternate) alternate = decodeEntities(href);
  }
  if (alternate) return alternate;

  const guid = decodeEntities(innerXml(block, ['guid', 'id'])).replace(/<[^>]+>/g, '').trim();
  if (guid.startsWith('https://')) return guid;
  return rssLink || alternate || '';
}

function parseFeedXml(xml, feed) {
  const items = [];
  const rssItems = extractBlocks(xml, 'item');
  const atomEntries = extractBlocks(xml, 'entry');
  const blocks = rssItems.length ? rssItems : atomEntries;

  for (const block of blocks) {
    const title = stripTags(innerXml(block, ['title']));
    const rawLink = extractLink(block);
    const normalized = normalizeUrl(rawLink);
    if (!title || !normalized) continue;

    const publishedAt =
      parseDate(innerXml(block, ['pubDate', 'published', 'updated', 'dc:date'])) ||
      new Date().toISOString();

    const excerptSource = stripTags(
      innerXml(block, ['description', 'summary', 'content:encoded', 'content'])
    );

    items.push({
      id: stableId(normalized),
      title,
      excerpt: truncateAtWordBoundary(cleanExcerpt(title, excerptSource), feed.excerptMaxLength),
      url: normalized,
      source: feed.name,
      category: feed.category,
      publishedAt,
      imageUrl: extractImage(block),
    });
  }

  return items;
}

async function fetchFeed(feed, timeoutMs, excerptMaxLength) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const response = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
      },
      redirect: 'follow',
    });
    const elapsedMs = Date.now() - started;
    if (!response.ok) {
      return {
        id: feed.id,
        name: feed.name,
        category: feed.category,
        url: feed.url,
        ok: false,
        status: response.status,
        elapsedMs,
        itemCount: 0,
        error: `HTTP ${response.status}`,
        items: [],
      };
    }
    const xml = await response.text();
    const parsed = parseFeedXml(xml, { ...feed, excerptMaxLength });
    return {
      id: feed.id,
      name: feed.name,
      category: feed.category,
      url: feed.url,
      ok: parsed.length > 0,
      status: response.status,
      elapsedMs,
      itemCount: parsed.length,
      error: parsed.length ? undefined : 'No parseable items',
      items: parsed,
    };
  } catch (error) {
    return {
      id: feed.id,
      name: feed.name,
      category: feed.category,
      url: feed.url,
      ok: false,
      status: 0,
      elapsedMs: Date.now() - started,
      itemCount: 0,
      error: error instanceof Error ? error.message : String(error),
      items: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

function normalizeTitle(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function fingerprint(items) {
  return JSON.stringify(
    items.map((item) => [item.id, item.title, item.url, item.publishedAt, item.category, item.imageUrl || ''])
  );
}

async function readExisting() {
  try {
    return JSON.parse(await readFile(OUTPUT_PATH, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const timeoutMs = config.timeoutMs || 10000;
  const maxItemsPerFeed = config.maxItemsPerFeed || 12;
  const maxTotalItems = config.maxTotalItems || 140;
  const excerptMaxLength = config.excerptMaxLength || 220;

  const results = await Promise.all(
    config.feeds.map((feed) => fetchFeed(feed, timeoutMs, excerptMaxLength))
  );

  console.log('Per-feed status:');
  for (const result of results) {
    const status = result.ok ? 'OK' : 'FAIL';
    console.log(
      `  [${status}] ${result.category.padEnd(14)} ${result.name.padEnd(24)} HTTP ${String(result.status).padEnd(3)} items=${String(result.itemCount).padStart(3)} ${result.elapsedMs}ms${result.error ? ` (${result.error})` : ''}`
    );
  }

  const successful = results.filter((result) => result.ok);
  if (successful.length === 0) {
    console.error('All feeds failed; leaving existing data/rss-feed.json unchanged.');
    process.exit(1);
  }

  const seenUrls = new Set();
  const seenTitles = new Set();
  const collected = [];

  for (const result of successful) {
    const newest = [...result.items]
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      .slice(0, maxItemsPerFeed);
    for (const item of newest) {
      const titleKey = normalizeTitle(item.title);
      if (seenUrls.has(item.url) || (titleKey && seenTitles.has(titleKey))) continue;
      seenUrls.add(item.url);
      if (titleKey) seenTitles.add(titleKey);
      collected.push(item);
    }
  }

  collected.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  const items = collected.slice(0, maxTotalItems).map((item) => {
    const output = { ...item };
    if (!output.imageUrl) delete output.imageUrl;
    return output;
  });

  const existing = await readExisting();
  if (existing && fingerprint(existing.items || []) === fingerprint(items)) {
    console.log(
      `No material item changes (${items.length} items). Skipping write to avoid a wasted rebuild.`
    );
    return;
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    feedCount: successful.length,
    itemCount: items.length,
    items,
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  const byCategory = {};
  for (const item of items) {
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
  }
  console.log(
    `Wrote ${OUTPUT_PATH} — ${payload.feedCount} feeds, ${payload.itemCount} items`
  );
  console.log('Items by category:', byCategory);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
