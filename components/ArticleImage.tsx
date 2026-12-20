'use client';

import Image from 'next/image';
import { useState } from 'react';
import { getImageAltText, getPreferredArticleImage } from '@/lib/images';
import { titleCaseCategory } from '@/lib/text';
import { categoryBadgeStyle } from '@/lib/categories';

interface ArticleImageProps {
  article: any;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

function GeometricFallback({
  category,
  fill,
  width,
  height,
  className,
}: {
  category?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
}) {
  const tint = categoryBadgeStyle(category);
  const label = titleCaseCategory(category);

  return (
    <div
      className={`relative bg-[#131A22] overflow-hidden ${fill ? 'absolute inset-0' : 'w-full h-full'} ${className ?? ''}`}
      style={fill ? undefined : { minHeight: height || 180 }}
      aria-hidden="true"
    >
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="225" fill="#131A22" />
        <g opacity="0.18" stroke="rgba(255,255,255,0.35)" strokeWidth="1">
          {Array.from({ length: 11 }).map((_, i) => (
            <line key={`v-${i}`} x1={i * 40} y1="0" x2={i * 40} y2="225" />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h-${i}`} x1="0" y1={i * 40} x2="400" y2={i * 40} />
          ))}
        </g>
        <rect x="28" y="28" width="72" height="72" rx="16" fill={tint.bg} stroke={tint.text} strokeOpacity="0.45" />
        <path
          d="M44 78 L58 58 L70 68 L86 46 L96 58"
          stroke={tint.text}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span className="absolute bottom-3 left-3 text-[11px] font-semibold" style={{ color: tint.text }}>
        {label}
      </span>
    </div>
  );
}

/**
 * Prefer the article's own og:image / imageUrl. When missing or blocked,
 * render a dark geometric category fallback instead of stock photography.
 */
export default function ArticleImage({
  article,
  fill,
  width,
  height,
  className,
  priority,
  sizes,
}: ArticleImageProps) {
  const preferred = getPreferredArticleImage(article);
  const [failed, setFailed] = useState(!preferred);
  const alt = getImageAltText(article);

  if (failed || !preferred) {
    return (
      <GeometricFallback
        category={article?.category}
        fill={fill}
        width={width}
        height={height}
        className={className}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={preferred}
        alt={alt}
        fill
        className={className}
        priority={priority}
        sizes={sizes}
        onError={() => setFailed(true)}
        unoptimized
      />
    );
  }

  return (
    <Image
      src={preferred}
      alt={alt}
      width={width || 800}
      height={height || 450}
      className={className}
      priority={priority}
      sizes={sizes}
      onError={() => setFailed(true)}
      unoptimized
    />
  );
}
