/**
 * Analytics utilities for Trend Pulse
 * 
 * Integrates:
 * 1. Google Analytics 4 (GA4)
 * 2. Vercel Analytics (via @vercel/analytics)
 * 3. Custom event tracking
 */

// TypeScript definitions for gtag
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

// Google Analytics 4 Configuration — env only, never a hardcoded measurement ID
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';

// Check if GA is enabled
export const isGAEnabled = GA_MEASUREMENT_ID.length > 0;

function canSendToGa(): boolean {
  return (
    typeof window !== 'undefined' &&
    isGAEnabled &&
    typeof window.gtag === 'function' &&
    localStorage.getItem('trendpulse-cookie-consent') === 'accepted'
  );
}

// Page view tracking
export const pageview = (url: string) => {
  if (canSendToGa()) {
    window.gtag('event', 'page_view', {
      page_path: url,
      send_to: GA_MEASUREMENT_ID,
    });
  }
};

// Event tracking
export const event = ({
  action,
  category,
  label,
  value,
}: {
  action: string;
  category: string;
  label?: string;
  value?: number;
}) => {
  if (canSendToGa()) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

// Article-specific events
export const trackArticleView = (articleId: number, title: string, category: string) => {
  event({
    action: 'article_view',
    category: 'Content',
    label: title,
    value: articleId,
  });
  
  // Also track category view
  event({
    action: 'category_view',
    category: 'Content',
    label: category,
  });
};

export const trackArticleShare = (articleId: number, platform: string) => {
  event({
    action: 'article_share',
    category: 'Social',
    label: platform,
    value: articleId,
  });
};

export const trackSearch = (query: string, results: number) => {
  event({
    action: 'search',
    category: 'User Interaction',
    label: query,
    value: results,
  });
};

export const trackNewsletterSignup = (email: string) => {
  event({
    action: 'newsletter_signup',
    category: 'Conversion',
    label: email,
  });
};

export const trackAdClick = (adPosition: string) => {
  event({
    action: 'ad_click',
    category: 'Monetization',
    label: adPosition,
  });
};

export const trackAutomationUpdate = (articlesCount: number) => {
  event({
    action: 'automation_update',
    category: 'System',
    label: 'Articles Updated',
    value: articlesCount,
  });
};

// User engagement metrics
export const trackTimeOnPage = (pageUrl: string, seconds: number) => {
  event({
    action: 'time_on_page',
    category: 'Engagement',
    label: pageUrl,
    value: seconds,
  });
};

export const trackScrollDepth = (pageUrl: string, percentage: number) => {
  event({
    action: 'scroll_depth',
    category: 'Engagement',
    label: pageUrl,
    value: percentage,
  });
};

// Error tracking
export const trackError = (errorType: string, message: string) => {
  event({
    action: 'error',
    category: 'System',
    label: `${errorType}: ${message}`,
  });
};

// Performance tracking
export const trackPageLoad = (pageUrl: string, loadTime: number) => {
  event({
    action: 'page_load',
    category: 'Performance',
    label: pageUrl,
    value: loadTime,
  });
};

// Custom dimensions (for enhanced tracking)
export const setCustomDimensions = (dimensions: Record<string, any>) => {
  if (canSendToGa()) {
    window.gtag('set', dimensions);
  }
};

// User properties
export const setUserProperties = (properties: Record<string, any>) => {
  if (canSendToGa()) {
    window.gtag('set', 'user_properties', properties);
  }
};

// E-commerce tracking (for future AdSense revenue)
export const trackRevenue = (amount: number, currency: string = 'EUR') => {
  event({
    action: 'revenue',
    category: 'Monetization',
    label: currency,
    value: amount,
  });
};

// Automation health tracking
export const trackAutomationHealth = (
  status: 'success' | 'warning' | 'error',
  message: string,
  articlesProcessed: number
) => {
  event({
    action: 'automation_health',
    category: 'System',
    label: `${status}: ${message}`,
    value: articlesProcessed,
  });
};

// Export all tracking functions
export default {
  pageview,
  event,
  trackArticleView,
  trackArticleShare,
  trackSearch,
  trackNewsletterSignup,
  trackAdClick,
  trackAutomationUpdate,
  trackTimeOnPage,
  trackScrollDepth,
  trackError,
  trackPageLoad,
  setCustomDimensions,
  setUserProperties,
  trackRevenue,
  trackAutomationHealth,
};