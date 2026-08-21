import { NextRequest, NextResponse } from 'next/server';
import { AuthGuard } from '@/infrastructure/security/auth.guard';
import { container } from '@/infrastructure/container';

export async function GET(request: NextRequest) {
  // Solo usuarios autenticados con estado ACTIVE (o ADMIN) pueden acceder al contenido
  const guard = await AuthGuard.requireActiveUser(request);
  if (!guard.authenticated || !guard.user) {
    return guard.errorResponse!;
  }

  try {
    const contents = await container.contentRepository.findAllPublished();

    return NextResponse.json({
      success: true,
      user: {
        id: guard.user.userId,
        email: guard.user.email,
        status: guard.user.status,
      },
      data: contents.map((c) => c.toJSON()),
    });
  } catch (error) {
    console.error('[Content API Error]:', error);
    return NextResponse.json(
      { error: 'Error al obtener el contenido exclusivo.', code: 'INTERNAL_SERVER_ERROR' },
      { status: 500 }
    );
  }
}
