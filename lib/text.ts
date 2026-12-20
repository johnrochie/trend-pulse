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
 * Clean excerpt/summary text: drop blockquote markers and common markdown noise
 * so cards never show raw `> ` prefixes or leftover emphasis markers.
 */
export function stripMarkdownNoise(text: string): string {
  if (!text) return text;
  return stripBlockquotePrefixes(text)
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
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
