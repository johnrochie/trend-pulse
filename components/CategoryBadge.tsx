import { categoryBadgeStyle } from '@/lib/categories';
import { titleCaseCategory } from '@/lib/text';

export default function CategoryBadge({
  category,
  className = '',
}: {
  category?: string;
  className?: string;
}) {
  const style = categoryBadgeStyle(category);
  return (
    <span
      className={`inline-flex items-center h-[22px] px-2 rounded-full text-[11px] font-semibold leading-none ${className}`}
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      {titleCaseCategory(category)}
    </span>
  );
}
