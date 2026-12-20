/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === 'development';

const cspHeader = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com https://www.googletagservices.com https://www.googleadservices.com https://www.google.com https://www.gstatic.com https://fundingchoicesmessages.google.com https://*.adtrafficquality.google https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.googletagmanager.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://*.googlesyndication.com https://*.adtrafficquality.google https://csi.gstatic.com https://fundingchoicesmessages.google.com https://vitals.vercel-insights.com https://*.vercel-insights.com https://va.vercel-scripts.com",
  "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://pagead2.googlesyndication.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: cspHeader },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig = {
  poweredByHeader: false,

  async headers() {
    return [
      {
        source: '/ads.txt',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          ...securityHeaders,
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, stale-while-revalidate=86400',
          },
        ],
      },
    ];
  },

  async redirects() {
    return [];
  },

  images: {
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.ft.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i0.wp.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.theglobeandmail.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.thedailybeast.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'media-cldnry.s-nbcnews.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'deadline.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'fdn.gsmarena.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'assets.warhammer-community.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'assets.bwbx.io',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'assets-prd.ignimgs.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'gizmodo.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'image.cnbcfm.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.pushsquare.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'imagez.tmz.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'pyxis.nymag.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 's.hdnux.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'techcrunch.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'variety.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.hollywoodreporter.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.slashgear.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.washingtonpost.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'nypost.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ichef.bbci.co.uk',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'a57.foxnews.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 's.yimg.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.usatoday.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.mos.cms.futurecdn.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'spacedaily.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.arstechnica.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'imageio.forbes.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'dims.apnews.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'media.cnn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'img.ksl.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'platform.theverge.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.notebookcheck.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'kotaku.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.sciencealert.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'pagesix.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'static.foxnews.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'platform.cagesideseats.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.the-sun.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.eatingwell.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'c.ndtvimg.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'assets1.cbsnewsstatic.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'assets.vogue.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.f4wonline.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.macrumors.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.dexerto.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'collive.com',
        pathname: '/**',
      }
    ],
  },
};

module.exports = nextConfig;
