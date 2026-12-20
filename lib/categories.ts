export const HOME_CATEGORIES = [
  { label: 'All', slug: '' },
  { label: 'Technology', slug: 'technology' },
  { label: 'Business', slug: 'business' },
  { label: 'Finance', slug: 'finance' },
  { label: 'Science', slug: 'science' },
  { label: 'Health', slug: 'health' },
  { label: 'Entertainment', slug: 'entertainment' },
  { label: 'Lifestyle', slug: 'lifestyle' },
] as const;

export const CATEGORY_BADGE_STYLES: Record<string, { bg: string; text: string }> = {
  technology: { bg: 'rgba(59, 130, 246, 0.15)', text: '#93C5FD' },
  tech: { bg: 'rgba(59, 130, 246, 0.15)', text: '#93C5FD' },
  business: { bg: 'rgba(168, 85, 247, 0.15)', text: '#D8B4FE' },
  finance: { bg: 'rgba(16, 185, 129, 0.15)', text: '#6EE7B7' },
  science: { bg: 'rgba(34, 211, 238, 0.15)', text: '#67E8F9' },
  health: { bg: 'rgba(34, 197, 94, 0.15)', text: '#86EFAC' },
  entertainment: { bg: 'rgba(244, 114, 182, 0.15)', text: '#F9A8D4' },
  lifestyle: { bg: 'rgba(251, 146, 60, 0.15)', text: '#FDBA74' },
  politics: { bg: 'rgba(248, 113, 113, 0.15)', text: '#FCA5A5' },
  sports: { bg: 'rgba(250, 204, 21, 0.15)', text: '#FDE047' },
  general: { bg: 'rgba(156, 168, 183, 0.15)', text: '#C9D3DF' },
};

export function categoryBadgeStyle(category?: string) {
  const key = (category || 'general').toLowerCase();
  return CATEGORY_BADGE_STYLES[key] ?? CATEGORY_BADGE_STYLES.general;
}
