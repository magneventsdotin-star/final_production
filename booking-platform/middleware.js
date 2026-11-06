import { NextResponse } from 'next/server';

export function middleware(request) {
  const host = request.headers.get('host') || '';
  const pathname = request.nextUrl.pathname;
  const search = request.nextUrl.search;

  // 1. Enforce Canonical Apex Domain (Permanent 301 Redirect www -> non-www)
  if (host.startsWith('www.')) {
    const apexHost = host.replace(/^www\./, '');
    const targetUrl = `https://${apexHost}${pathname}${search}`;
    return NextResponse.redirect(targetUrl, 301);
  }

  // 2. Normalize accidental double slashes in URLs to prevent duplicate indexing
  if (pathname.length > 1 && pathname.includes('//')) {
    const cleanPath = pathname.replace(/\/+/g, '/');
    const targetUrl = new URL(`${cleanPath}${search}`, request.url);
    return NextResponse.redirect(targetUrl, 301);
  }

  // 3. Allow all verified crawlers & regular traffic without restrictions
  return NextResponse.next();
}

export const config = {
  // Run on all request paths except _next/static, _next/image, favicon, and static files
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.png|icon-512.png|apple-icon.png|site.webmanifest|assets|sw.js).*)',
  ],
};
