import type { APIRoute } from 'astro';
import { container } from '../../infrastructure/container';

export const GET: APIRoute = async () => {
  try {
    const settings = await container.getPlatformSettingsUseCase.execute();
    return new Response(
      JSON.stringify({ success: true, data: settings.toJSON() }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=60',
        },
      }
    );
  } catch (error) {
    console.error('[Get Settings Error]:', error);
    return new Response(
      JSON.stringify({ error: 'Error al consultar configuración de la plataforma.', code: 'INTERNAL_SERVER_ERROR' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
