import type { APIRoute } from 'astro';
import { ApproveUserSchema } from '../../../infrastructure/validation/schemas';
import { adminRouteRateLimiter } from '../../../infrastructure/security/rate-limiter';
import { COOKIE_NAMES } from '../../../infrastructure/security/cookies.helper';
import { UserRole } from '../../../core/domain/enums/user-role.enum';
import { DomainError } from '../../../core/domain/errors/domain-errors';
import { container } from '../../../infrastructure/container';

export const POST: APIRoute = async ({ request, cookies }) => {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';

  // 1. Rate Limiting administrativo
  const rateLimit = adminRouteRateLimiter.check(`admin:${ip}`);
  if (!rateLimit.allowed) {
    return new Response(
      JSON.stringify({ error: 'Demasiadas solicitudes administrativas.', code: 'RATE_LIMIT_EXCEEDED' }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 2. RBAC check vía token
  const accessToken = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!accessToken) {
    return new Response(
      JSON.stringify({ error: 'No autenticado.', code: 'UNAUTHENTICATED' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const currentUser = await container.authService.verifyAccessToken(accessToken);
  if (!currentUser || currentUser.role !== UserRole.ADMIN) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado. Se requiere rol ADMIN.', code: 'FORBIDDEN_ADMIN_REQUIRED' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 3. Validar payload con Zod
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: 'JSON inválido.', code: 'INVALID_JSON' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const validation = ApproveUserSchema.safeParse(body);
  if (!validation.success) {
    return new Response(
      JSON.stringify({
        error: 'Parámetros inválidos.',
        code: 'VALIDATION_ERROR',
        details: validation.error.flatten().fieldErrors,
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 4. Ejecutar Caso de Uso de Aprobación Manual
  try {
    const result = await container.manualApproveUserUseCase.execute({
      adminUserId: currentUser.userId,
      targetUserId: validation.data.targetUserId,
      reason: validation.data.reason,
      ipAddress: ip,
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Usuario activado exitosamente y correo de bienvenida enviado.',
        data: result,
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

    console.error('[Approve User Error]:', error);
    return new Response(
      JSON.stringify({ error: 'Error interno del servidor.', code: 'INTERNAL_SERVER_ERROR' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
