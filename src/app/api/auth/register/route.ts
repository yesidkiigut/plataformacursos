import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authRouteRateLimiter } from '@/infrastructure/security/rate-limiter';
import { DomainError } from '@/core/domain/errors/domain-errors';
import { container } from '@/infrastructure/container';

const RegisterWithPaymentSchema = z.object({
  email: z.string().email('Email inválido').max(255).trim().toLowerCase(),
  password: z.string().min(8, 'Contraseña mínimo 8 caracteres').max(128).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Debe contener mayúscula, minúscula y número'),
  fullName: z.string().min(2).max(100).trim().transform((v) => v.replace(/[<>]/g, '')),
  referenceNumber: z.string().min(3).max(100).trim().default('REF-PENDING-SUBMISSION'),
  amount: z.number().positive().default(49.99),
  receiptUrl: z.string().url().optional().nullable(),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const rateLimit = authRouteRateLimiter.check(`register:${ip}`);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Demasiadas solicitudes. Por favor espera unos momentos.', code: 'RATE_LIMIT_EXCEEDED' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(rateLimit.resetInMs / 1000)) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Cuerpo JSON inválido.', code: 'INVALID_JSON' }, { status: 400 });
  }

  const validation = RegisterWithPaymentSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: 'Datos de registro inválidos.', code: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const result = await container.registerPendingUserUseCase.execute({
      email: validation.data.email,
      password: validation.data.password,
      fullName: validation.data.fullName,
      referenceNumber: validation.data.referenceNumber,
      amount: validation.data.amount,
      receiptUrl: validation.data.receiptUrl,
      ipAddress: ip,
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    if (error instanceof DomainError) {
      return NextResponse.json({ error: error.message, code: error.errorCode }, { status: error.statusCode });
    }
    console.error('[Register Route Error]:', error);
    return NextResponse.json({ error: 'Error interno del servidor.', code: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}
