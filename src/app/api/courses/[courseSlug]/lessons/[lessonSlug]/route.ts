import { NextRequest, NextResponse } from 'next/server';
import { CookiesHelper } from '@/infrastructure/security/cookies.helper';
import { DomainError } from '@/core/domain/errors/domain-errors';
import { container } from '@/infrastructure/container';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseSlug: string; lessonSlug: string }> }
) {
  const { courseSlug, lessonSlug } = await params;

  // 1. Extraer usuario autenticado de la cookie si existe
  const accessToken = CookiesHelper.getAccessTokenFromRequest(request);
  let userId: string | null = null;

  if (accessToken) {
    const payload = await container.authService.verifyAccessToken(accessToken);
    if (payload) {
      userId = payload.userId;
    }
  }

  // 2. Ejecutar caso de uso de entrega controlada de lección y video
  try {
    const lessonDetails = await container.getLessonPlaybackDetailsUseCase.execute({
      courseSlug,
      lessonSlug,
      userId,
    });

    return NextResponse.json({ success: true, data: lessonDetails }, { status: 200 });
  } catch (error) {
    if (error instanceof DomainError) {
      return NextResponse.json({ error: error.message, code: error.errorCode }, { status: error.statusCode });
    }
    console.error('[Get Lesson Playback Error]:', error);
    return NextResponse.json({ error: 'Error al consultar la lección solicitada.', code: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}
