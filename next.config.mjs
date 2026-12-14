import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(fileURLToPath(import.meta.url));

// The Content Security Policy is set per request in middleware.ts (strict, nonce-based).

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=(), accelerometer=(), gyroscope=(), magnetometer=(), browsing-topics=(), display-capture=()' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
  { key: 'Origin-Agent-Cluster', value: '?1' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pins the project root so Next.js ignores stray lockfiles elsewhere on the computer
  outputFileTracingRoot: root,
  poweredByHeader: false,
  // the site uses plain <img>; switching the optimizer off removes its endpoint as an attack surface
  images: { unoptimized: true },
  productionBrowserSourceMaps: false,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // RedForge X Threat Twin: a standalone page whose one script is allowed by its exact hash
      { source: '/threat-twin.html', headers: [{ key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'sha256-xBpLzPCSBSVksj6xBc/EFdCbC0UusmJ8pB+W0s+eF8M='; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests" }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      // lets the official MITRE ATT&CK Navigator load my coverage layer
      { source: '/attack-layer.json', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }, { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' }, { key: 'Content-Security-Policy', value: "default-src 'none'" }, { key: 'Cache-Control', value: 'public, max-age=3600' }] },
      // static files never need to run scripts
      { source: '/resume/:path*', headers: [{ key: 'Content-Security-Policy', value: "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; sandbox" }] },
      { source: '/.well-known/:path*', headers: [{ key: 'Content-Security-Policy', value: "default-src 'none'" }] },
    ];
  },
};

export default nextConfig;
