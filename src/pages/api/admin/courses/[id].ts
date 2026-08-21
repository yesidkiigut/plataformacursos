import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../../../infrastructure/security/cookies.helper';
import { UserRole } from '../../../../core/domain/enums/user-role.enum';
import { container } from '../../../../infrastructure/container';
import { z } from 'zod';

const UpdateCourseSchema = z.object({
  title: z.string().min(3).max(255),
  slug: z.string().min(3).max(255),
  description: z.string().min(10),
  thumbnailUrl: z.string().url(),
  isPublished: z.boolean().optional(),
  modules: z.array(
    z.object({
      id: z.string().optional(),
      title: z.string().min(2),
      order: z.number().int().min(1),
      lessons: z.array(
        z.object({
          id: z.string().optional(),
          title: z.string().min(2),
          slug: z.string().optional(),
          videoUrl: z.string().url(),
          durationSeconds: z.number().int().min(0).optional(),
          order: z.number().int().min(1),
          isFreePreview: z.boolean().optional(),
        })
      ),
      resources: z.array(
        z.object({
          id: z.string().optional(),
          title: z.string().min(2),
          fileUrl: z.string().url(),
          fileType: z.enum(['pdf', 'word', 'zip', 'link', 'code']).default('pdf'),
          fileSizeBytes: z.number().int().optional(),
        })
      ).optional(),
    })
  ).optional(),
});

// GET: Course full details for editing
export const GET: APIRoute = async ({ params, cookies }) => {
  const token = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!token) {
    return new Response(JSON.stringify({ error: 'No autenticado.' }), { status: 401 });
  }

  const user = await container.authService.verifyAccessToken(token);
  if (!user || user.role !== UserRole.ADMIN) {
    return new Response(JSON.stringify({ error: 'Acceso denegado. Se requiere rol ADMIN.' }), { status: 403 });
  }

  const courseId = params.id;
  if (!courseId) {
    return new Response(JSON.stringify({ error: 'ID de curso requerido.' }), { status: 400 });
  }

  try {
    const details = await container.getCourseFullDetailsUseCase.execute(courseId);
    return new Response(JSON.stringify({ success: true, data: details }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || 'Error al obtener datos del curso.' }),
      { status: 404, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

// PUT: Update course & curriculum
export const PUT: APIRoute = async ({ params, request, cookies }) => {
  const token = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!token) {
    return new Response(JSON.stringify({ error: 'No autenticado.' }), { status: 401 });
  }

  const user = await container.authService.verifyAccessToken(token);
  if (!user || user.role !== UserRole.ADMIN) {
    return new Response(JSON.stringify({ error: 'Acceso denegado. Se requiere rol ADMIN.' }), { status: 403 });
  }

  const courseId = params.id;
  if (!courseId) {
    return new Response(JSON.stringify({ error: 'ID de curso requerido.' }), { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const validation = UpdateCourseSchema.safeParse(body);
  if (!validation.success) {
    return new Response(
      JSON.stringify({ error: 'Parámetros inválidos.', details: validation.error.flatten().fieldErrors }),
      { status: 400 }
    );
  }

  try {
    const updatedCourse = await container.updateCourseUseCase.execute({
      adminUserId: user.userId,
      courseId,
      title: validation.data.title,
      slug: validation.data.slug,
      description: validation.data.description,
      thumbnailUrl: validation.data.thumbnailUrl,
      isPublished: validation.data.isPublished,
      modules: validation.data.modules,
    });

    return new Response(
      JSON.stringify({ success: true, message: 'Curso actualizado exitosamente.', data: updatedCourse.toJSON() }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('[Update Course Error]:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Error al actualizar curso.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

// DELETE: Remove course
export const DELETE: APIRoute = async ({ params, cookies }) => {
  const token = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!token) {
    return new Response(JSON.stringify({ error: 'No autenticado.' }), { status: 401 });
  }

  const user = await container.authService.verifyAccessToken(token);
  if (!user || user.role !== UserRole.ADMIN) {
    return new Response(JSON.stringify({ error: 'Acceso denegado. Se requiere rol ADMIN.' }), { status: 403 });
  }

  const courseId = params.id;
  if (!courseId) {
    return new Response(JSON.stringify({ error: 'ID de curso requerido.' }), { status: 400 });
  }

  try {
    await container.deleteCourseUseCase.execute(user.userId, courseId);
    return new Response(
      JSON.stringify({ success: true, message: 'Curso eliminado exitosamente.' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('[Delete Course Error]:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Error al eliminar curso.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
