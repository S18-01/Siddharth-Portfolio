import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { honeypotFeed } from './app/honeypotConfig';

// when the honeypot feed is hosted elsewhere, allow the browser to fetch it
const feedOrigin = /^https:\/\//.test(honeypotFeed) ? ' ' + new URL(honeypotFeed).origin : '';

/*
 * Strict Content Security Policy with a fresh nonce on every request.
 * Only scripts that carry this nonce (Next.js adds it to its own scripts automatically)
 * can run, so injected scripts are blocked without needing 'unsafe-inline'.
 */
// ---------- edge shield: runs before anything else ----------
// This site is static: it has no API routes, server actions or image optimizer,
// so the only requests it ever needs are GET and HEAD. Everything below is refused
// at the edge, which also removes whole classes of framework bugs from reach.
const PROBE = /(^|\/)(\.env|\.git|\.svn|\.hg|\.ds_store|\.aws|\.ssh|\.npmrc|\.htaccess|\.htpasswd|wp-admin|wp-login|wp-content|wp-includes|xmlrpc\.php|phpmyadmin|pma|cgi-bin|vendor\/phpunit|actuator|server-status|config\.(json|ya?ml|php)|backup|dump\.sql|id_rsa|web\.config|composer\.(json|lock)|package-lock\.json|yarn\.lock|\.next\/server|etc\/(passwd|shadow|hosts)|proc\/self|win\.ini|boot\.ini)(\/|$|\.)/i;
const BAD_EXT = /\.(php\d?|asp|aspx|jsp|cgi|pl|env|ini|sql|bak|old|swp|log|sh|py|rb)$/i;
const SCANNER_UA = /(sqlmap|nikto|acunetix|netsparker|w3af|masscan|zgrab|wpscan|dirbuster|gobuster|feroxbuster|ffuf|wfuzz|nessus|openvas|havij|commix|jaeles|xsstrike|dotdotpwn)/i;

function refuse(status: number, extra?: Record<string, string>) {
  return new NextResponse(null, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } });
}

function shield(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  const h = request.headers;
  if (request.method !== 'GET' && request.method !== 'HEAD') return refuse(405, { Allow: 'GET, HEAD' });
  // internal or server-action headers have no business arriving from the internet
  if (h.has('x-middleware-subrequest') || h.has('next-action')) return refuse(400);
  if (pathname.startsWith('/_next/image')) return refuse(404);
  if (SCANNER_UA.test(h.get('user-agent') || '')) return refuse(403);
  let path = pathname;
  try { path = decodeURIComponent(pathname); } catch { return refuse(400); }
  if (path.includes('\0') || /(^|\/)\.\.(\/|$)/.test(path) || PROBE.test(path) || BAD_EXT.test(path)) return refuse(404);
  if (request.nextUrl.search.length > 512 || request.url.length > 2048) return refuse(414);
  return null;
}

export function middleware(request: NextRequest) {
  const blocked = shield(request);
  if (blocked) return blocked;
  if (process.env.NODE_ENV !== 'production') return NextResponse.next(); // dev mode needs eval for hot reload

  const nonce = btoa(crypto.randomUUID());
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    `connect-src 'self' https://api.web3forms.com${feedOrigin}`,
    "frame-src 'self' https://open.spotify.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self' mailto:",
    "object-src 'none'",
    "worker-src 'self'",
    "manifest-src 'self'",
    'upgrade-insecure-requests',
  ].join('; ');

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [
    // every page and every path a scanner might try; static assets are served straight from the CDN
    '/((?!_next/static|favicon.ico|images/|resume/|threat-twin\\.html$|.*\\.(?:png|jpg|jpeg|webp|svg|pdf|ico|txt|json|xml|woff2?|css|js|map)$).*)',
    '/_next/image',
  ],
};
