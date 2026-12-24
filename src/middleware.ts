import { NextRequest, NextResponse } from 'next/server';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function getAllowedOrigins(request: NextRequest): Set<string> {
  const origins = new Set<string>([
    request.nextUrl.origin,
    'https://blog.brianmep.com',
    'https://www.blog.brianmep.com',
  ]);

  const envUrls = [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.NEXTAUTH_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
  ];

  for (const rawUrl of envUrls) {
    if (!rawUrl) continue;
    try {
      origins.add(new URL(rawUrl).origin);
    } catch {
      // Ignorar URLs de entorno mal formadas
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }

  return origins;
}

function applySecurityHeaders(response: NextResponse): void {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains'
    );
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApiRoute = pathname.startsWith('/api/');
  const isWebhookRoute = pathname.startsWith('/api/webhooks/');
  const origin = request.headers.get('origin');
  const allowedOrigins = getAllowedOrigins(request);
  const isAllowedOrigin = origin ? allowedOrigins.has(origin) : false;

  if (isApiRoute && !isWebhookRoute) {
    // Preflight CORS: solo responder permitido a orígenes en lista blanca (nunca '*')
    if (request.method === 'OPTIONS') {
      if (!origin || !isAllowedOrigin) {
        return new NextResponse(null, { status: 403 });
      }
      const preflight = new NextResponse(null, { status: 204 });
      preflight.headers.set('Access-Control-Allow-Origin', origin);
      preflight.headers.set('Vary', 'Origin');
      preflight.headers.set('Access-Control-Allow-Credentials', 'true');
      preflight.headers.set(
        'Access-Control-Allow-Methods',
        'GET, POST, PUT, PATCH, DELETE, OPTIONS'
      );
      preflight.headers.set(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization'
      );
      applySecurityHeaders(preflight);
      return preflight;
    }

    // Protección CSRF adicional: rechazar mutaciones cross-origin de orígenes no permitidos
    if (MUTATING_METHODS.has(request.method) && origin && !isAllowedOrigin) {
      return NextResponse.json(
        { error: 'Origen no permitido' },
        { status: 403 }
      );
    }
  }

  const response = NextResponse.next();
  applySecurityHeaders(response);

  // Nunca exponer Access-Control-Allow-Origin: * en /api/*
  if (isApiRoute && !isWebhookRoute && origin && isAllowedOrigin) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Vary', 'Origin');
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }

  return response;
}

export const config = {
  matcher: [
    // Aplicar a todas las páginas y rutas API, excluyendo assets estáticos internos de Next.js
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)',
  ],
};
