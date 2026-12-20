'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { isFeedFresh } from '@/lib/text';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Daily Digest', href: '/daily-digest' },
  { label: 'Search', href: '/search' },
  { label: 'Quiz', href: '/quiz' },
  { label: 'About', href: '/about' },
];

function formatStamp(iso: string, withTime: boolean) {
  try {
    return format(parseISO(iso), withTime ? 'MMM d, yyyy, h:mm a' : 'MMM d, yyyy');
  } catch {
    return '';
  }
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [latestPublishedAt, setLatestPublishedAt] = useState<string | null>(null);
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    fetch('/api/articles?limit=20')
      .then((res) => res.json())
      .then((data) => {
        if (!mounted || !data?.success || !Array.isArray(data.data)) return;
        const latest = data.data.find(
          (article: { type?: string; slug?: string; publishedAt?: string }) =>
            article.type !== 'daily-digest' && !article.slug?.startsWith('daily-digest-')
        );
        if (latest?.publishedAt) setLatestPublishedAt(latest.publishedAt);
      })
      .catch(() => {
        /* status pill stays hidden until a timestamp is available */
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Focus trap and Escape to close mobile menu
  useEffect(() => {
    if (!isMenuOpen) return;
    const el = menuRef.current;
    if (!el) return;
    const focusables = el.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])'
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    first?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const fresh = isFeedFresh(latestPublishedAt ?? undefined);
  const dateLabel = latestPublishedAt ? formatStamp(latestPublishedAt, false) : '';
  const dateTimeLabel = latestPublishedAt ? formatStamp(latestPublishedAt, true) : '';

  const statusPill = latestPublishedAt ? (
    fresh ? (
      <span className="inline-flex items-center gap-1.5 h-6 px-2 rounded-full text-[12px] font-medium text-[#22C55E] bg-[rgba(34,197,94,0.12)] border border-[rgba(34,197,94,0.28)] tabular-nums">
        <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
        LIVE
      </span>
    ) : (
      <span className="inline-flex items-center h-6 px-2 rounded-full text-[12px] font-medium text-[#6B7888] bg-[#19222C] border border-[rgba(255,255,255,0.08)] tabular-nums">
        Updated {dateLabel}
      </span>
    )
  ) : null;

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#0B0F14]/95 backdrop-blur-md border-b border-[rgba(255,255,255,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[52px] md:h-14">
            <Link href="/" className="flex items-center gap-2.5 group min-w-0">
              <span
                className="relative shrink-0 w-7 h-7 rounded-[7px] bg-gradient-to-br from-[#3B82F6] to-[#6366F1]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 28 28" className="absolute inset-0 w-7 h-7" fill="none">
                  <path
                    d="M6 18 L11 12 L15 16 L20 9 L23 13"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="font-space text-[18px] md:text-[20px] font-bold text-[#F4F6F8] tracking-[-0.02em]">
                Trend Pulse
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6" aria-label="Main">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className={`text-[13px] font-medium transition-colors ${
                    pathname === item.href ? 'text-[#F4F6F8]' : 'text-[#9CA8B7] hover:text-[#F4F6F8]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-3">
                {statusPill}
                {dateTimeLabel && (
                  <time
                    dateTime={latestPublishedAt ?? undefined}
                    className="text-[12px] font-medium text-[#6B7888] tabular-nums"
                  >
                    Updated {dateTimeLabel}
                  </time>
                )}
              </div>
              <div className="md:hidden">{statusPill}</div>
              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 text-[#9CA8B7] hover:text-[#F4F6F8] transition-colors"
                aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-[rgba(255,255,255,0.08)] bg-[#0B0F14]"
              role="dialog"
              aria-label="Mobile menu"
            >
              <nav className="px-4 py-4 space-y-1" aria-label="Mobile">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#131A22] transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span className="font-medium text-[#F4F6F8]">{item.label}</span>
                  </Link>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
