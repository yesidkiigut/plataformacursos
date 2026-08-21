import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../../infrastructure/security/cookies.helper';

export const POST: APIRoute = async ({ cookies }) => {
  cookies.delete(COOKIE_NAMES.ACCESS_TOKEN, { path: '/' });
  cookies.delete(COOKIE_NAMES.REFRESH_TOKEN, { path: '/' });

  return new Response(
    JSON.stringify({ success: true, message: 'Sesión cerrada con éxito.' }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
};
