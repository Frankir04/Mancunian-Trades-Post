/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    typedRoutes: true,
    optimizePackageImports: ['lucide-react', 'framer-motion', 'recharts']
  },
  // Remove compiler options when using Babel
  // compiler: {
  //   removeConsole: process.env.NODE_ENV === 'production'
  // },
  images: {
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 86400,
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;"
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  swcMinify: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8000/api/:path*',
      },
    ];
  },
  async headers() {
    const performanceHeaders = [
      { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
    ];

    return [
      {
        source: '/_next/static/(.*)',
        headers: performanceHeaders
      },
      {
        source: '/favicon.ico',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400' }
        ]
      }
    ];
  }
}

export default nextConfig
