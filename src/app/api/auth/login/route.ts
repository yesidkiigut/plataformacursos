import { NextRequest, NextResponse } from 'next/server';
import { LoginUserSchema } from '@/infrastructure/validation/schemas';
import { authRouteRateLimiter } from '@/infrastructure/security/rate-limiter';
import { CookiesHelper } from '@/infrastructure/security/cookies.helper';
import { DomainError } from '@/core/domain/errors/domain-errors';
import { container } from '@/infrastructure/container';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const rateLimit = authRouteRateLimiter.check(`login:${ip}`);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: 'Demasiados intentos de inicio de sesión. Por favor espera antes de intentar nuevamente.',
        code: 'RATE_LIMIT_EXCEEDED',
      },
      {
        status: 429,
        headers: { 'Retry-After': String(Math.ceil(rateLimit.resetInMs / 1000)) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Cuerpo de solicitud inválido (JSON malformado).', code: 'INVALID_JSON' },
      { status: 400 }
    );
  }

  const validation = LoginUserSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      {
        error: 'Credenciales inválidas.',
        code: 'VALIDATION_ERROR',
        details: validation.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const result = await container.authenticateUserUseCase.execute({
      email: validation.data.email,
      password: validation.data.password,
      ipAddress: ip,
    });

    const response = NextResponse.json({
      success: true,
      data: {
        user: result.user,
        expiresIn: result.expiresIn,
      },
    });

    // Fijar cookies HttpOnly, Secure y SameSite=Strict
    CookiesHelper.setAuthCookies(response, result.accessToken, result.refreshToken);

    return response;
  } catch (error) {
    if (error instanceof DomainError) {
      return NextResponse.json(
        { error: error.message, code: error.errorCode },
        { status: error.statusCode }
      );
    }

    console.error('[Login API Error]:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor al procesar la autenticación.', code: 'INTERNAL_SERVER_ERROR' },
      { status: 500 }
    );
  }
}
