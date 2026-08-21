import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../../../infrastructure/security/cookies.helper';
import { UserRole } from '../../../../core/domain/enums/user-role.enum';
import { container } from '../../../../infrastructure/container';
import { z } from 'zod';

const CreateCourseSchema = z.object({
  title: z.string().min(3).max(255),
  slug: z.string().min(3).max(255),
  description: z.string().min(10),
  thumbnailUrl: z.string().url(),
  isPublished: z.boolean().optional().default(false),
});

// GET: List all courses for Admin
export const GET: APIRoute = async ({ cookies }) => {
  const token = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!token) {
    return new Response(JSON.stringify({ error: 'No autenticado.' }), { status: 401 });
  }

  const user = await container.authService.verifyAccessToken(token);
  if (!user || user.role !== UserRole.ADMIN) {
    return new Response(JSON.stringify({ error: 'Acceso denegado. Se requiere rol ADMIN.' }), { status: 403 });
  }

  try {
    const courses = await container.courseRepository.findAll(false); // all, including unpublished
    const courseList = await Promise.all(
      courses.map(async (c) => {
        const modules = await container.moduleRepository.findByCourseId(c.id);
        let totalLessons = 0;
        for (const m of modules) {
          const lessons = await container.lessonRepository.findByModuleId(m.id);
          totalLessons += lessons.length;
        }
        return {
          id: c.id,
          title: c.title,
          slug: c.slug,
          description: c.description,
          thumbnailUrl: c.thumbnailUrl,
          isPublished: c.isPublished,
          modulesCount: modules.length,
          lessonsCount: totalLessons,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
        };
      })
    );

    return new Response(JSON.stringify({ success: true, data: courseList }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('[Admin Get Courses Error]:', error);
    return new Response(JSON.stringify({ error: 'Error al consultar cursos.' }), { status: 500 });
  }
};

// POST: Create new course
export const POST: APIRoute = async ({ request, cookies }) => {
  const token = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!token) {
    return new Response(JSON.stringify({ error: 'No autenticado.' }), { status: 401 });
  }

  const user = await container.authService.verifyAccessToken(token);
  if (!user || user.role !== UserRole.ADMIN) {
    return new Response(JSON.stringify({ error: 'Acceso denegado. Se requiere rol ADMIN.' }), { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const validation = CreateCourseSchema.safeParse(body);
  if (!validation.success) {
    return new Response(
      JSON.stringify({ error: 'Datos de curso inválidos.', details: validation.error.flatten().fieldErrors }),
      { status: 400 }
    );
  }

  try {
    const course = await container.createCourseUseCase.execute({
      adminUserId: user.userId,
      title: validation.data.title,
      slug: validation.data.slug,
      description: validation.data.description,
      thumbnailUrl: validation.data.thumbnailUrl,
      isPublished: validation.data.isPublished,
    });

    return new Response(
      JSON.stringify({ success: true, message: 'Curso registrado exitosamente.', data: course.toJSON() }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('[Create Course Error]:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Error al crear el curso.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
