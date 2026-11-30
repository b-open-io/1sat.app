import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  reactCompiler: false,
  turbopack: {
    // Stray lockfiles above the repo make Next infer the wrong workspace root
    root: __dirname,
    resolveAlias: {
      '@': './',
    },
  },
  experimental: {
    optimizePackageImports: ['geist'],
  },
  headers: async () => [
    {
      source: '/(.*)',
      headers: securityHeaders,
    },
    {
      source: '/videos/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      // BRC-169 handle discovery for name@1sat.app: clients fetch https://1sat.app/manifest.json (redirected
      // here) for the certifier key and the resolve/search endpoints on id.1sat.app. Browsers fetch it
      // cross-origin, so it needs CORS. Keep it a copy of https://id.1sat.app/manifest.json.
      source: '/manifest.json',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: '*' },
        { key: 'Cache-Control', value: 'public, max-age=300' },
      ],
    },
    {
      // The association file has no extension, so it would otherwise be served as
      // octet-stream. With the global nosniff header that makes iOS reject it, and every
      // Universal Link silently falls back to opening this site in Safari instead.
      source: '/.well-known/apple-app-site-association',
      headers: [
        { key: 'Content-Type', value: 'application/json' },
        { key: 'Cache-Control', value: 'public, max-age=3600' },
      ],
    },
  ],
}

export default nextConfig
