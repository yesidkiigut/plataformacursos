import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../../infrastructure/security/cookies.helper';
import { UserRole } from '../../../core/domain/enums/user-role.enum';
import { container } from '../../../infrastructure/container';
import { z } from 'zod';

const UpdateSettingsSchema = z.object({
  platformName: z.string().min(2).max(100).optional(),
  tagline: z.string().min(2).max(255).optional(),
  logoUrl: z.string().url().optional(),
  faviconUrl: z.string().optional(),
  bannerUrl: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color hexadecimal inválido (ej. #3b82f6)').optional(),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color hexadecimal inválido (ej. #10b981)').optional(),
});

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

  const validation = UpdateSettingsSchema.safeParse(body);
  if (!validation.success) {
    return new Response(
      JSON.stringify({ error: 'Parámetros inválidos.', details: validation.error.flatten().fieldErrors }),
      { status: 400 }
    );
  }

  try {
    const updated = await container.updatePlatformSettingsUseCase.execute({
      adminUserId: user.userId,
      platformName: validation.data.platformName,
      tagline: validation.data.tagline,
      logoUrl: validation.data.logoUrl,
      faviconUrl: validation.data.faviconUrl,
      bannerUrl: validation.data.bannerUrl,
      primaryColor: validation.data.primaryColor,
      secondaryColor: validation.data.secondaryColor,
    });

    return new Response(
      JSON.stringify({ success: true, message: 'Configuración actualizada exitosamente.', data: updated.toJSON() }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('[Update Settings Error]:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Error al actualizar configuración.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
