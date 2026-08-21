import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../infrastructure/security/cookies.helper';
import { UserStatus } from '../../core/domain/enums/user-status.enum';
import { UserRole } from '../../core/domain/enums/user-role.enum';
import { container } from '../../infrastructure/container';

export const GET: APIRoute = async ({ cookies }) => {
  const accessToken = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!accessToken) {
    return new Response(
      JSON.stringify({ error: 'No autenticado.', code: 'UNAUTHENTICATED' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const currentUser = await container.authService.verifyAccessToken(accessToken);
  if (!currentUser) {
    return new Response(
      JSON.stringify({ error: 'Token inválido o expirado.', code: 'INVALID_TOKEN' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Verificar estado ACTIVE o rol ADMIN
  if (currentUser.status !== UserStatus.ACTIVE && currentUser.role !== UserRole.ADMIN) {
    return new Response(
      JSON.stringify({
        error: `Acceso restringido. Tu cuenta está en estado '${currentUser.status}'. Requiere aprobación previa de un Administrador.`,
        code: 'ACCOUNT_NOT_ACTIVE',
        status: currentUser.status,
      }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const courses = await container.courseRepository.findAll(true);

    const enrichedCourses = await Promise.all(
      courses.map(async (course) => {
        const modules = await container.moduleRepository.findByCourseId(course.id);
        let lessonsCount = 0;
        let firstLessonSlug = '';

        for (const mod of modules) {
          const lessons = await container.lessonRepository.findByModuleId(mod.id);
          lessonsCount += lessons.length;
          if (!firstLessonSlug && lessons.length > 0) {
            firstLessonSlug = lessons[0].slug;
          }
        }

        return {
          id: course.id,
          title: course.title,
          slug: course.slug,
          body: course.description,
          thumbnailUrl: course.thumbnailUrl,
          isPublished: course.isPublished,
          modulesCount: modules.length,
          lessonsCount,
          firstLessonSlug: firstLessonSlug || 'introduccion-puertos-y-adaptadores',
          createdAt: course.createdAt.toISOString(),
        };
      })
    );

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: currentUser.userId,
          email: currentUser.email,
          status: currentUser.status,
        },
        data: enrichedCourses,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[Get Content Error]:', error);
    return new Response(
      JSON.stringify({ error: 'Error al consultar contenidos.', code: 'INTERNAL_SERVER_ERROR' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
