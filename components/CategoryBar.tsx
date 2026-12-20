import Link from 'next/link';
import { HOME_CATEGORIES } from '@/lib/categories';

export default function CategoryBar({
  activeSlug = '',
}: {
  activeSlug?: string;
}) {
  return (
    <div className="border-b border-[rgba(255,255,255,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="News categories"
          className="category-scroll flex flex-nowrap overflow-x-auto gap-2 py-3"
        >
          {HOME_CATEGORIES.map(({ label, slug }) => {
            const href = slug ? `/articles?category=${slug}` : '/';
            const isActive = slug === activeSlug;
            return (
              <Link
                key={label}
                href={href}
                className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#F4F6F8] text-[#0B0F14] font-semibold'
                    : 'bg-[#161E27] text-[#C9D3DF] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.18)]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
