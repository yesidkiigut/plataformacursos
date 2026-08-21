import { defineMiddleware } from 'astro:middleware';
import { COOKIE_NAMES } from './infrastructure/security/cookies.helper';
import { JwtAuthService } from './infrastructure/adapters/security/jwt-auth.service';
import { UserRole } from './core/domain/enums/user-role.enum';
import { ensureDatabaseBootstrapped } from './infrastructure/db/auto-bootstrap';

const authService = new JwtAuthService();

export const onRequest = defineMiddleware(async (context, next) => {
  // Asegurar que la base de datos esté inicializada en el primer request
  await ensureDatabaseBootstrapped();

  const { url, cookies, redirect, locals } = context;
  const pathname = url.pathname;
  const isExplicitLogout = pathname === '/logout' || url.searchParams.get('logout') === '1';

  // Si es una solicitud de cierre de sesión, limpiar cookies y sesión
  if (isExplicitLogout) {
    cookies.delete(COOKIE_NAMES.ACCESS_TOKEN, { path: '/' });
    cookies.delete(COOKIE_NAMES.REFRESH_TOKEN, { path: '/' });
    locals.user = undefined;
    if (pathname === '/logout') {
      return redirect('/login');
    }
  }

  let accessToken = isExplicitLogout ? undefined : cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  const refreshToken = isExplicitLogout ? undefined : cookies.get(COOKIE_NAMES.REFRESH_TOKEN)?.value;

  // 1. Validar Access Token
  if (accessToken) {
    const payload = await authService.verifyAccessToken(accessToken);
    if (payload) {
      locals.user = {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
        status: payload.status,
      };
    }
  }

  // 2. Silent Refresh: Si el Access Token venció pero existe un Refresh Token válido
  if (!locals.user && refreshToken) {
    const refreshPayload = await authService.verifyRefreshToken(refreshToken);
    if (refreshPayload) {
      try {
        const newTokens = await authService.generateTokenPair({
          userId: refreshPayload.userId,
          email: refreshPayload.email,
          role: refreshPayload.role,
          status: refreshPayload.status,
        });

        const isProd = process.env.NODE_ENV === 'production';

        // Fijar nuevo Access Token en las cookies
        cookies.set(COOKIE_NAMES.ACCESS_TOKEN, newTokens.accessToken, {
          path: '/',
          httpOnly: true,
          secure: isProd,
          sameSite: 'strict',
          maxAge: 900, // 15 minutos
        });

        // Rotar Refresh Token
        cookies.set(COOKIE_NAMES.REFRESH_TOKEN, newTokens.refreshToken, {
          path: '/',
          httpOnly: true,
          secure: isProd,
          sameSite: 'strict',
          maxAge: 604800, // 7 días
        });

        locals.user = {
          userId: refreshPayload.userId,
          email: refreshPayload.email,
          role: refreshPayload.role,
          status: refreshPayload.status,
        };
      } catch (err) {
        console.error('[Middleware] Error en Silent Refresh:', err);
      }
    } else {
      // Refresh token inválido o vencido: limpiar cookies
      cookies.delete(COOKIE_NAMES.ACCESS_TOKEN, { path: '/' });
      cookies.delete(COOKIE_NAMES.REFRESH_TOKEN, { path: '/' });
    }
  }

  // 3. Control de Rutas Protegidas (RBAC y Sesión)
  const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/registro');
  const isProtectedRoute = pathname.startsWith('/dashboard');
  const isAdminRoute = pathname.startsWith('/admin');

  // Redirigir usuarios autenticados si intentan entrar al login/registro
  if (isAuthRoute && locals.user) {
    return redirect('/dashboard');
  }

  // Proteger /dashboard (Redirige al login si la sesión caducó)
  if (isProtectedRoute && !locals.user) {
    return redirect(`/login?expired=1&redirect=${encodeURIComponent(pathname)}`);
  }

  // Proteger /admin (Requiere sesión activa y rol ADMIN)
  if (isAdminRoute) {
    if (!locals.user) {
      return redirect(`/login?expired=1&redirect=${encodeURIComponent(pathname)}`);
    }
    if (locals.user.role !== UserRole.ADMIN) {
      return redirect('/dashboard?error=unauthorized_admin');
    }
  }

  const response = await next();

  // 4. Inyección de Headers de Seguridad Endurecidos y CSP Estricta
  const cspHeader = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://player.vimeo.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https://images.unsplash.com https://*.vimeocdn.com https://i.vimeocdn.com https://secure.gravatar.com",
    "frame-src 'self' https://player.vimeo.com https://*.vimeo.com https://www.youtube-nocookie.com https://www.youtube.com",
    "media-src 'self' blob: https://*.vimeocdn.com https://commondatastorage.googleapis.com",
    "connect-src 'self' http://localhost:4000 https://vimeo.com https://*.vimeo.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  response.headers.set('Content-Security-Policy', cspHeader);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('X-XSS-Protection', '1; mode=block');

  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }

  return response;
});
