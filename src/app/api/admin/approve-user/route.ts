import { NextRequest, NextResponse } from 'next/server';
import { ApproveUserSchema } from '@/infrastructure/validation/schemas';
import { adminRouteRateLimiter } from '@/infrastructure/security/rate-limiter';
import { AuthGuard } from '@/infrastructure/security/auth.guard';
import { DomainError } from '@/core/domain/errors/domain-errors';
import { container } from '@/infrastructure/container';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';

  // 1. Rate Limiting específico para rutas administrativas
  const rateLimit = adminRouteRateLimiter.check(`admin:${ip}`);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: 'Demasiadas solicitudes administrativas. Por favor aguarde un momento.',
        code: 'RATE_LIMIT_EXCEEDED',
      },
      {
        status: 429,
        headers: { 'Retry-After': String(Math.ceil(rateLimit.resetInMs / 1000)) },
      }
    );
  }

  // 2. Control de Acceso RBAC: Solo usuarios autenticados con rol ADMIN
  const guard = await AuthGuard.requireAdmin(request);
  if (!guard.authenticated || !guard.user) {
    return guard.errorResponse!;
  }

  // 3. Sanitización y Validación de Input con Zod
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Cuerpo de solicitud inválido (JSON malformado).', code: 'INVALID_JSON' },
      { status: 400 }
    );
  }

  const validation = ApproveUserSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      {
        error: 'Parámetros de aprobación inválidos.',
        code: 'VALIDATION_ERROR',
        details: validation.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // 4. Ejecución del Caso de Uso de Aprobación Manual
  try {
    const result = await container.manualApproveUserUseCase.execute({
      adminUserId: guard.user.userId,
      targetUserId: validation.data.targetUserId,
      reason: validation.data.reason,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Usuario aprobado y activado exitosamente. Se ha enviado el correo de bienvenida.',
        data: result,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof DomainError) {
      return NextResponse.json(
        { error: error.message, code: error.errorCode },
        { status: error.statusCode }
      );
    }

    // Registro seguro sin fuga de datos internos
    console.error('[Admin Approve User Error]:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor al procesar la aprobación del usuario.', code: 'INTERNAL_SERVER_ERROR' },
      { status: 500 }
    );
  }
}
