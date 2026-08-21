import { NextRequest, NextResponse } from 'next/server';
import { AuthGuard } from '@/infrastructure/security/auth.guard';
import { CreateCourseSchema } from '@/infrastructure/adapters/validation/zod-schemas';
import { DomainError } from '@/core/domain/errors/domain-errors';
import { container } from '@/infrastructure/container';

export async function POST(request: NextRequest) {
  // 1. RBAC Guard: Solo administradores
  const guard = await AuthGuard.requireAdmin(request);
  if (!guard.authenticated || !guard.user) {
    return guard.errorResponse!;
  }

  // 2. Validación de Entrada con Zod
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Cuerpo JSON inválido.', code: 'INVALID_JSON' }, { status: 400 });
  }

  const validation = CreateCourseSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: 'Datos de curso inválidos.', code: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // 3. Ejecución del Caso de Uso
  try {
    const course = await container.createCourseUseCase.execute({
      adminUserId: guard.user.userId,
      title: validation.data.title,
      slug: validation.data.slug,
      description: validation.data.description,
      thumbnailUrl: validation.data.thumbnailUrl,
      isPublished: validation.data.isPublished,
    });

    return NextResponse.json({ success: true, data: course }, { status: 201 });
  } catch (error) {
    if (error instanceof DomainError) {
      return NextResponse.json({ error: error.message, code: error.errorCode }, { status: error.statusCode });
    }
    console.error('[Create Course Error]:', error);
    return NextResponse.json({ error: 'Error al crear el curso.', code: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}
