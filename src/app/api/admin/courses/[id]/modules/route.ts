import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthGuard } from '@/infrastructure/security/auth.guard';
import { DomainError } from '@/core/domain/errors/domain-errors';
import { container } from '@/infrastructure/container';

const CreateModuleAndLessonsSchema = z.object({
  moduleTitle: z.string().min(3).max(255).trim(),
  moduleOrder: z.number().int().positive().default(1),
  lessons: z.array(
    z.object({
      title: z.string().min(3).max(255).trim(),
      slug: z.string().min(3).max(255).trim().toLowerCase().regex(/^[a-z0-9-]+$/),
      videoUrl: z.string().url().trim(),
      durationSeconds: z.number().int().nonnegative().default(0),
      order: z.number().int().positive().default(1),
      isFreePreview: z.boolean().optional().default(false),
    })
  ).min(1, 'Debes incluir al menos una lección para el módulo'),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: courseId } = await params;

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

  const validation = CreateModuleAndLessonsSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: 'Datos de módulo y clases inválidos.', code: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // 3. Ejecución del Caso de Uso
  try {
    const result = await container.createModuleAndLessonsUseCase.execute({
      adminUserId: guard.user.userId,
      courseId,
      moduleTitle: validation.data.moduleTitle,
      moduleOrder: validation.data.moduleOrder,
      lessons: validation.data.lessons,
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    if (error instanceof DomainError) {
      return NextResponse.json({ error: error.message, code: error.errorCode }, { status: error.statusCode });
    }
    console.error('[Create Module & Lessons Error]:', error);
    return NextResponse.json({ error: 'Error al agregar el módulo y las lecciones.', code: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}
