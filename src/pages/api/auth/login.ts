import type { APIRoute } from 'astro';
import { LoginUserSchema } from '../../../infrastructure/validation/schemas';
import { authRouteRateLimiter } from '../../../infrastructure/security/rate-limiter';
import { COOKIE_NAMES } from '../../../infrastructure/security/cookies.helper';
import { DomainError } from '../../../core/domain/errors/domain-errors';
import { container } from '../../../infrastructure/container';

export const POST: APIRoute = async ({ request, cookies }) => {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const rateLimit = authRouteRateLimiter.check(`login:${ip}`);

  if (!rateLimit.allowed) {
    return new Response(
      JSON.stringify({
        error: 'Demasiados intentos de acceso. Por favor intenta más tarde.',
        code: 'RATE_LIMIT_EXCEEDED',
      }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: 'Cuerpo de solicitud inválido.', code: 'INVALID_JSON' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const validation = LoginUserSchema.safeParse(body);
  if (!validation.success) {
    return new Response(
      JSON.stringify({
        error: 'Credenciales inválidas.',
        code: 'VALIDATION_ERROR',
        details: validation.error.flatten().fieldErrors,
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const result = await container.authenticateUserUseCase.execute({
      email: validation.data.email,
      password: validation.data.password,
      ipAddress: ip,
    });

    const isProduction = process.env.NODE_ENV === 'production';

    // Set secure HttpOnly cookies in Astro
    cookies.set(COOKIE_NAMES.ACCESS_TOKEN, result.accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
      path: '/',
      maxAge: 15 * 60,
    });

    cookies.set(COOKIE_NAMES.REFRESH_TOKEN, result.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          user: result.user,
          expiresIn: result.expiresIn,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    if (error instanceof DomainError) {
      return new Response(
        JSON.stringify({ error: error.message, code: error.errorCode }),
        { status: error.statusCode, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.error('[Login API Error]:', error);
    return new Response(
      JSON.stringify({ error: 'Error interno del servidor.', code: 'INTERNAL_SERVER_ERROR' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
