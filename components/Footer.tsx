'use client';

import Link from 'next/link';
import { TrendingUp, Zap } from 'lucide-react';
import CookiePreferencesLink from '@/components/CookiePreferencesLink';
import { subscribeNewsletter } from '@/app/actions/subscribe-newsletter';
import { useState } from 'react';

const footerLinks = {
  newsCategories: [
    { name: 'Technology', href: '/articles?category=technology' },
    { name: 'Business', href: '/articles?category=business' },
    { name: 'Science', href: '/articles?category=science' },
    { name: 'Health', href: '/articles?category=health' },
    { name: 'Lifestyle', href: '/articles?category=lifestyle' },
    { name: 'Entertainment', href: '/articles?category=entertainment' },
  ],
  Resources: [
    { name: 'Articles', href: '/articles' },
    { name: 'Daily Digest', href: '/daily-digest' },
    { name: 'Search', href: '/search' },
    { name: 'Quiz', href: '/quiz' },
  ],
  Company: [
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
  ],
};

export default function Footer() {
  const [footerNewsletterStatus, setFooterNewsletterStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [footerError, setFooterError] = useState('');

  async function handleFooterNewsletter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('footer-email') as string;
    const honeypot = formData.get('website_url') as string;
    setFooterNewsletterStatus('sending');
    setFooterError('');
    const result = await subscribeNewsletter(email, honeypot);
    if (result.ok) {
      setFooterNewsletterStatus('success');
      e.currentTarget.reset();
    } else {
      setFooterNewsletterStatus('error');
      setFooterError(result.error ?? 'Something went wrong.');
    }
  }

  return (
    <footer className="bg-[#0B0F14] border-t border-[rgba(255,255,255,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-[8px] bg-gradient-to-br from-[#3B82F6] to-[#6366F1]" />
                <div>
                  <h2 className="font-space text-xl font-bold text-[#F4F6F8]">
                    Trend Pulse
                  </h2>
                  <p className="text-sm text-[#9CA8B7]">Automated news aggregation and summaries</p>
                </div>
              </div>
              <p className="text-[#9CA8B7] mb-6">
                Trend Pulse collects publicly reported stories and publishes automated summaries
                across technology, business, science, health, and entertainment.
              </p>
            </div>

            <div className="mb-8">
              <h3 className="font-bold text-[#F4F6F8] mb-4">Get Daily Trend Alerts</h3>
              {footerNewsletterStatus === 'success' ? (
                <p className="text-green-400 text-sm">Thanks for subscribing.</p>
              ) : (
                <form className="flex flex-col sm:flex-row gap-2" onSubmit={handleFooterNewsletter}>
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="footer-website_url">Leave blank</label>
                    <input type="text" id="footer-website_url" name="website_url" tabIndex={-1} autoComplete="off" />
                  </div>
                  <input
                    type="email"
                    name="footer-email"
                    placeholder="Your inbox"
                    className="flex-1 px-4 py-3 bg-[#19222C] border border-[rgba(255,255,255,0.08)] rounded-lg text-[#F4F6F8] placeholder-[#6B7888] focus:outline-none focus:border-[#3B82F6]"
                    required
                  />
                  <button
                    type="submit"
                    disabled={footerNewsletterStatus === 'sending'}
                    className="px-6 py-3 bg-[#F4F6F8] hover:bg-white text-[#0B0F14] rounded-lg font-semibold transition-all disabled:opacity-50"
                  >
                    {footerNewsletterStatus === 'sending' ? 'Subscribing…' : 'Subscribe'}
                  </button>
                </form>
              )}
              {footerNewsletterStatus === 'error' && <p className="text-red-400 text-xs mt-2">{footerError}</p>}
              <p className="text-xs text-[#6B7888] mt-2">
                No spam, unsubscribe anytime.
              </p>
            </div>
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-bold text-[#F4F6F8] mb-6 flex items-center gap-2">
                {category === 'newsCategories' && <TrendingUp className="w-4 h-4" />}
                {category === 'Resources' && <Zap className="w-4 h-4" />}
                {category === 'newsCategories' ? 'News Categories' : category === 'Resources' ? 'Resources' : category}
              </h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-[#9CA8B7] hover:text-[#F4F6F8] transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#0B0F14] border-t border-[rgba(255,255,255,0.08)]">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <p className="text-[#9CA8B7]">
                © {new Date().getFullYear()} Trend Pulse. All rights reserved.
              </p>
              <p className="text-sm text-[#6B7888] mt-1">
                Automated news aggregator and summary service. Always check the original source.
              </p>
              <p className="text-xs text-[#6B7888] mt-2">
                As an Amazon Associate we earn from qualifying purchases.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <a
                href="https://www.evomedia.site"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#9CA8B7] hover:text-[#F4F6F8] transition-colors"
              >
                Evolution Media
              </a>
              <Link href="/contact" className="text-sm text-[#9CA8B7] hover:text-[#F4F6F8]">
                Contact
              </Link>
              <Link href="/privacy" className="text-sm text-[#9CA8B7] hover:text-[#F4F6F8]">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-sm text-[#9CA8B7] hover:text-[#F4F6F8]">
                Terms of Service
              </Link>
              <Link href="/cookies" className="text-sm text-[#9CA8B7] hover:text-[#F4F6F8]">
                Cookie Policy
              </Link>
              <CookiePreferencesLink />
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-8 right-8 p-3 bg-[#19222C] border border-[rgba(255,255,255,0.08)] text-[#F4F6F8] rounded-full shadow-2xl hover:border-[rgba(255,255,255,0.18)] transition-transform z-40"
        aria-label="Back to top"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </button>
    </footer>
  );
}
