// Text cleanup utilities for article display and outbound email

/** Escape user-supplied text before interpolating into HTML email bodies. */
export function escapeHtml(value: string): string {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Strip CR/LF so user input cannot inject extra email headers. */
export function stripHeaderNewlines(value: string): string {
  return (value || '').replace(/[\r\n]/g, '');
}

const CATEGORY_LABELS: Record<string, string> = {
  tech: 'Technology',
  technology: 'Technology',
  business: 'Business',
  finance: 'Finance',
  science: 'Science',
  health: 'Health',
  entertainment: 'Entertainment',
  lifestyle: 'Lifestyle',
  politics: 'Politics',
  sports: 'Sports',
  general: 'General',
};

/**
 * Strip source name suffix from article titles (e.g. "Story - IGN" → "Story")
 * NewsAPI often appends the source name to the title with " - " or " | "
 */
export function cleanTitle(title: string, sourceName?: string): string {
  if (!title) return title;
  // If we have the exact source name, try to strip it specifically
  if (sourceName) {
    const suffixDash = ` - ${sourceName}`;
    const suffixPipe = ` | ${sourceName}`;
    if (title.endsWith(suffixDash)) return title.slice(0, -suffixDash.length).trim();
    if (title.endsWith(suffixPipe)) return title.slice(0, -suffixPipe.length).trim();
  }
  // Generic: if the last segment after " - " or " | " looks like a source name
  // (short, ≤40 chars, no sentence structure), strip it
  const dashParts = title.split(' - ');
  if (dashParts.length >= 2) {
    const lastPart = dashParts[dashParts.length - 1];
    if (lastPart.length <= 40 && !lastPart.includes(' the ') && !lastPart.includes(' and ')) {
      return dashParts.slice(0, -1).join(' - ').trim();
    }
  }
  return title;
}

/** Strip raw markdown blockquote prefixes (`> `) from each line. */
export function stripBlockquotePrefixes(text: string): string {
  if (!text) return text;
  return text.replace(/^\s*>\s*/gm, '');
}

/**
 * Convert Markdown to plain text for metadata, schema, RSS, and summaries.
 */
export function stripMarkdown(input: string | undefined | null): string {
  if (!input) return '';
  return input
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Clean excerpt/summary text: drop blockquote markers and common markdown noise
 * so cards never show raw `> ` prefixes or leftover emphasis markers.
 */
export function stripMarkdownNoise(text: string): string {
  return stripMarkdown(text);
}

/**
 * Truncate a string at a word boundary without exceeding maxLength.
 */
export function truncateAtWordBoundary(text: string, maxLength: number): string {
  const clean = (text || '').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const truncated = lastSpace >= Math.floor(maxLength * 0.5) ? sliced.slice(0, lastSpace) : sliced;
  return truncated.replace(/[\s,;:–—-]+$/g, '').trim();
}

/**
 * Cap HTML <title> strings at 60 characters on a word boundary.
 */
export function capTitle(title: string, maxLength = 60): string {
  return truncateAtWordBoundary(stripMarkdown(title), maxLength);
}

/**
 * Build a URL slug and truncate future slugs on hyphen/word boundaries.
 * Existing published article slugs must not be rewritten with this helper.
 */
export function generateSlug(title: string, maxLength = 60): string {
  const base = (title || '')
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (base.length <= maxLength) return base;
  const sliced = base.slice(0, maxLength);
  const lastHyphen = sliced.lastIndexOf('-');
  const truncated = lastHyphen >= Math.floor(maxLength * 0.5) ? sliced.slice(0, lastHyphen) : sliced;
  return truncated.replace(/-$/g, '');
}

/**
 * Drop a leading Markdown H1 so page templates can own the single visible <h1>.
 */
export function stripLeadingMarkdownH1(content: string): string {
  return (content || '').replace(/^\s*#\s+[^\n]+\n+/, '');
}

/** Title Case category labels used on badges and filters. */
export function titleCaseCategory(category?: string): string {
  if (!category) return 'General';
  const key = category.trim().toLowerCase();
  if (CATEGORY_LABELS[key]) return CATEGORY_LABELS[key];
  return category
    .trim()
    .split(/[\s_-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function formatReadTime(readTime?: string): string | null {
  if (!readTime) return null;
  const trimmed = readTime.trim();
  if (!trimmed) return null;
  return /read/i.test(trimmed) ? trimmed : `${trimmed} read`;
}

export function isFeedFresh(iso?: string, hours = 48): boolean {
  if (!iso) return false;
  const timestamp = new Date(iso).getTime();
  if (Number.isNaN(timestamp)) return false;
  return Date.now() - timestamp <= hours * 60 * 60 * 1000;
}
