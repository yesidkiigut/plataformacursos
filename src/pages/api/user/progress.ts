import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../../infrastructure/security/cookies.helper';
import { UpdateUserProgressSchema } from '../../../infrastructure/adapters/validation/zod-schemas';
import { UserProgress } from '../../../core/domain/entities/user-progress.entity';
import { randomUUID } from 'crypto';
import { container } from '../../../infrastructure/container';

export const POST: APIRoute = async ({ request, cookies }) => {
  const token = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!token) {
    return new Response(JSON.stringify({ error: 'No autenticado.' }), { status: 401 });
  }

  const user = await container.authService.verifyAccessToken(token);
  if (!user) {
    return new Response(JSON.stringify({ error: 'Token inválido.' }), { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const validation = UpdateUserProgressSchema.safeParse(body);
  if (!validation.success) {
    return new Response(JSON.stringify({ error: 'Datos de progreso inválidos.' }), { status: 400 });
  }

  try {
    const existing = await container.progressRepository.findByUserAndLesson(
      user.userId,
      validation.data.lessonId
    );

    if (existing) {
      existing.updateProgress(
        validation.data.lastWatchedSeconds,
        validation.data.completed
      );
      await container.progressRepository.update(existing);
    } else {
      const newProgress = UserProgress.create(
        {
          userId: user.userId,
          lessonId: validation.data.lessonId,
          completed: validation.data.completed ?? false,
          lastWatchedSeconds: validation.data.lastWatchedSeconds,
        },
        randomUUID()
      );
      await container.progressRepository.save(newProgress);
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('[Update Progress Error]:', error);
    return new Response(JSON.stringify({ error: 'Error al actualizar progreso.' }), { status: 500 });
  }
};
