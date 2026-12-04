import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/*
 * Rutas que en eddubarber.com NO se reescriben a /eddubarber:
 * - Archivos de la app instalable (manifest, service worker, íconos).
 *   Si se reescribieran, iOS no encuentra el service worker y el push no anda.
 * - El panel de NDI AI, por si el dueño entra a eddubarber.com/login
 *   o eddubarber.com/empresas desde el iPhone.
 */
const RUTAS_SIN_REESCRIBIR = [
  '/manifest.webmanifest',
  '/firebase-messaging-sw.js',
  '/icons/',
  '/login',
  '/recuperar',
  '/empresas',
  '/perfil',
  '/invitaciones',
];

function noSeReescribe(pathname: string) {
  return RUTAS_SIN_REESCRIBIR.some(
    (ruta) => pathname === ruta || pathname.startsWith(ruta.endsWith('/') ? ruta : `${ruta}/`)
  );
}

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const { pathname } = request.nextUrl;

  // Si la consulta viene desde el dominio de la barbería
  if (host.includes('eddubarber.com')) {
    if (noSeReescribe(pathname)) {
      return NextResponse.next();
    }

    // Si entran a la raíz "/", los reescribimos internamente a "/eddubarber"
    if (pathname === '/') {
      return NextResponse.rewrite(new URL('/eddubarber', request.url));
    }

    // Si entran a una subruta que no empiece con /eddubarber, la redirigimos dentro de eddubarber
    if (!pathname.startsWith('/eddubarber') && !pathname.startsWith('/_next') && !pathname.startsWith('/api')) {
      return NextResponse.rewrite(new URL(`/eddubarber${pathname}`, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
