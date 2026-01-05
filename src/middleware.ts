import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAccessToken } from '@/lib/auth';

// Paths that don't require authentication
const publicPaths = ['/login', '/api/auth/login'];

// Paths that require specific roles
const roleBasedPaths: { [key: string]: string[] } = {
  manager: ['/staff', '/api/staff'],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  console.log('Middleware for:', pathname);

  // Allow public paths
  if (publicPaths.some((path) => pathname.startsWith(path))) {
    console.log('Public path, allowing:', pathname);
    return NextResponse.next();
  }

  // Get token from cookie
  const token = request.cookies.get('accessToken')?.value;
  console.log('Access token:', token ? 'EXISTS' : 'MISSING');

  if (!token) {
    // Redirect to login if no token
    console.log('No token, redirecting to login');
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Verify token
  const payload = await verifyAccessToken(token);
  console.log('Token payload:', payload ? 'VALID' : 'INVALID');

  if (!payload) {
    // Invalid token - clear cookie and redirect
    console.log('Invalid token, redirecting to login');
    const response = pathname.startsWith('/api/')
      ? NextResponse.json({ error: 'Invalid token' }, { status: 401 })
      : NextResponse.redirect(new URL('/login', request.url));

    response.cookies.delete('accessToken');
    return response;
  }

  // Check role-based access
  for (const [role, paths] of Object.entries(roleBasedPaths)) {
    if (paths.some((path) => pathname.startsWith(path))) {
      if (payload.role !== role) {
        if (pathname.startsWith('/api/')) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
  }

  // Add user info to request headers for API routes
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', payload.userId);
  requestHeaders.set('x-user-role', payload.role);

  console.log('Access granted for:', pathname);
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
  runtime: 'nodejs', // Use Node.js runtime instead of Edge
};
