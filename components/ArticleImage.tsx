'use client';

import { useEffect, useRef, useState } from 'react';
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
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
          <rect x="0" y="0" width="72" height="72" rx="16" fill={tint.bg} stroke={tint.text} strokeOpacity="0.45" />
          <path
            d="M16 50 L30 30 L42 40 L58 18 L68 30"
            stroke={tint.text}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className="absolute bottom-3 left-3 text-[11px] font-semibold" style={{ color: tint.text }}>
        {label}
      </span>
    </div>
  );
}

/**
 * Render publisher thumbnails with a plain img tag so Vercel Image
 * Optimization is never invoked. Failed or missing images fall back to
 * the centered geometric placeholder. The complete/naturalWidth check
 * covers images that fail before React hydrates and attaches onError.
 */
export default function ArticleImage({
  article,
  fill,
  width,
  height,
  className,
  priority,
}: ArticleImageProps) {
  const preferred = getPreferredArticleImage(article);
  const [failed, setFailed] = useState(!preferred);
  const imgRef = useRef<HTMLImageElement>(null);
  const alt = getImageAltText(article);

  useEffect(() => {
    setFailed(!preferred);
  }, [preferred]);

  useEffect(() => {
    const node = imgRef.current;
    if (!node || !preferred) return;
    if (node.complete && node.naturalWidth === 0) {
      setFailed(true);
    }
  }, [preferred]);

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

  const imageClass = fill
    ? `absolute inset-0 w-full h-full ${className ?? ''}`
    : className;

  return (
    <img
      ref={imgRef}
      src={preferred}
      alt={alt}
      width={fill ? undefined : width || 800}
      height={fill ? undefined : height || 450}
      className={imageClass}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
