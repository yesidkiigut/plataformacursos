import type { APIRoute } from 'astro';
import { RegisterUserSchema } from '../../../infrastructure/validation/schemas';
import { authRouteRateLimiter } from '../../../infrastructure/security/rate-limiter';
import { DomainError } from '../../../core/domain/errors/domain-errors';
import { container } from '../../../infrastructure/container';

export const POST: APIRoute = async ({ request }) => {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const rateLimit = authRouteRateLimiter.check(`register:${ip}`);

  if (!rateLimit.allowed) {
    return new Response(
      JSON.stringify({
        error: 'Demasiadas solicitudes. Por favor espera antes de intentar nuevamente.',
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

  const validation = RegisterUserSchema.safeParse(body);
  if (!validation.success) {
    return new Response(
      JSON.stringify({
        error: 'Datos de registro inválidos.',
        code: 'VALIDATION_ERROR',
        details: validation.error.flatten().fieldErrors,
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const result = await container.registerPendingUserUseCase.execute({
      email: validation.data.email,
      password: validation.data.password,
      fullName: validation.data.fullName,
      documentType: validation.data.documentType,
      documentNumber: validation.data.documentNumber,
      phone: validation.data.phone,
      address: validation.data.address,
      referenceNumber: validation.data.paymentReference,
      amount: validation.data.paymentAmount || 49.99,
      receiptUrl: validation.data.receiptUrl || null,
      ipAddress: ip,
    });

    return new Response(JSON.stringify({ success: true, data: result }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    if (error instanceof DomainError) {
      return new Response(
        JSON.stringify({ error: error.message, code: error.errorCode }),
        { status: error.statusCode, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.error('[Register API Error]:', error);
    return new Response(
      JSON.stringify({ error: 'Error interno del servidor.', code: 'INTERNAL_SERVER_ERROR' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
