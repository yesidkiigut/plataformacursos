import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../../infrastructure/security/cookies.helper';

function clearCookies(cookies: any, redirectUrl?: string) {
  const isProduction = process.env.NODE_ENV === 'production';

  // 1. Astro Cookie API
  cookies.set(COOKIE_NAMES.ACCESS_TOKEN, '', {
    path: '/',
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    maxAge: 0,
    expires: new Date(0),
  });

  cookies.set(COOKIE_NAMES.REFRESH_TOKEN, '', {
    path: '/',
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    maxAge: 0,
    expires: new Date(0),
  });

  cookies.delete(COOKIE_NAMES.ACCESS_TOKEN, { path: '/' });
  cookies.delete(COOKIE_NAMES.REFRESH_TOKEN, { path: '/' });

  // 2. Explicit Set-Cookie response headers
  const secureFlag = isProduction ? '; Secure' : '';
  const accessHeader = `${COOKIE_NAMES.ACCESS_TOKEN}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Strict${secureFlag}`;
  const refreshHeader = `${COOKIE_NAMES.REFRESH_TOKEN}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Strict${secureFlag}`;

  const headers = new Headers();
  headers.append('Set-Cookie', accessHeader);
  headers.append('Set-Cookie', refreshHeader);
  headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  headers.set('Pragma', 'no-cache');
  headers.set('Expires', '0');

  if (redirectUrl) {
    headers.set('Location', redirectUrl);
    return new Response(null, { status: 302, headers });
  }

  headers.set('Content-Type', 'application/json');
  return new Response(
    JSON.stringify({ success: true, message: 'Sesión cerrada exitosamente.' }),
    { status: 200, headers }
  );
}

export const POST: APIRoute = async ({ cookies }) => {
  return clearCookies(cookies);
};

export const GET: APIRoute = async ({ cookies }) => {
  return clearCookies(cookies, '/login');
};
