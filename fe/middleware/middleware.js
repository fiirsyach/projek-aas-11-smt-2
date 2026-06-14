import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Public routes
  const isPublicRoute = pathname === '/' || pathname === '/login' || pathname === '/about';
  
  // Protected routes
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isLaporanRoute = pathname.startsWith('/laporan');
  
  if (isPublicRoute && token) {
    // Jika sudah login, redirect ke dashboard user
    return NextResponse.redirect(new URL('/dashboard/user', request.url));
  }
  
  if ((isDashboardRoute || isLaporanRoute) && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};