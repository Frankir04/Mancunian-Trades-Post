const nextConfig = {
  env: {
    NODE_ENV: process.env.NODE_ENV,
  },
  async headers() {
    // Use a less restrictive CSP in test mode
    const csp = process.env.NODE_ENV === 'test'
      ? "default-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:* https://localhost:*; script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:* https://localhost:*; style-src 'self' 'unsafe-inline' http://localhost:* https://localhost:*; img-src 'self' data: http://localhost:* https://localhost:*; connect-src 'self' http://localhost:* https://localhost:* ws://localhost:* wss://localhost:*; font-src 'self' data:"
      : [
          "default-src 'self' http://localhost:8000",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data:",
          "connect-src 'self' http://localhost:8000 http://localhost:3001 ws://localhost:3001 wss://localhost:8000",
          "font-src 'self' data:",
          "frame-ancestors 'none'",
          "base-uri 'self'",
          "form-action 'self' http://localhost:8000"
        ].join('; ');

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp }
        ]
      }
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8000/api/:path*'
      }
    ];
  }
};

export default nextConfig;