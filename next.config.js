/** @type {import('next').NextConfig} */
const nextConfig = {
  // Which build this is, baked into the browser code so open tabs can tell when a newer one is live. See lib/app-version.mjs.
  env: { NEXT_PUBLIC_APP_VERSION: process.env.VERCEL_GIT_COMMIT_SHA || 'local' },
  // Photo uploads from the admin are up to 5 MB. Admin pages need a sign-in, so this is not open to the public.
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  // Alchemist photos go through the image optimiser (next/image), so phones get small, compressed copies instead of
  // the full upload. Only the two places photos live are allowed: the team's site files and public uploads at /media.
  // Copies are kept for at least a week (uploads have random, never-reused addresses; site files change with a deploy).
  // Fewer sizes means fewer copies to make, which keeps this inside the host's free allowance as Alchemists join.
  images: {
    localPatterns: [
      { pathname: '/alchemists/**', search: '' },
      { pathname: '/media/**', search: '' },
    ],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [96, 128, 256, 384],
    qualities: [75],
    minimumCacheTTL: 604800,
  },
  // The old "guides/therapists" site became the Alchemists directory.
  // Old links keep working instead of landing on a 404.
  // Security headers on every response, and a noindex until launch. See lib/site.mjs.
  async headers() {
    const { securityHeaders, indexingOn } = await import('./lib/site.mjs');
    return [{ source: '/:path*', headers: securityHeaders({ production: process.env.NODE_ENV === 'production', indexing: indexingOn() }) }];
  },
  async redirects() {
    return [
      { source: '/therapists', destination: '/alchemists', permanent: true },
      { source: '/therapists/cass-dugan', destination: '/alchemists/cassidy-dugan', permanent: true },
      { source: '/therapists/:slug', destination: '/alchemists/:slug', permanent: true },
      { source: '/fund', destination: '/about', permanent: false },
      { source: '/subscribe', destination: '/', permanent: false },
      { source: '/contact', destination: '/about', permanent: false },
    ];
  },
};
module.exports = nextConfig;
