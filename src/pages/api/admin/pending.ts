import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../../infrastructure/security/cookies.helper';
import { UserRole } from '../../../core/domain/enums/user-role.enum';
import { container } from '../../../infrastructure/container';

export const GET: APIRoute = async ({ cookies }) => {
  const accessToken = cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  if (!accessToken) {
    return new Response(
      JSON.stringify({ error: 'No autenticado.', code: 'UNAUTHENTICATED' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const currentUser = await container.authService.verifyAccessToken(accessToken);
  if (!currentUser || currentUser.role !== UserRole.ADMIN) {
    return new Response(
      JSON.stringify({ error: 'Acceso denegado. Se requiere rol ADMIN.', code: 'FORBIDDEN' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const pendingData = await container.getPendingUsersAndPaymentsUseCase.execute(currentUser.userId);

    return new Response(
      JSON.stringify({ success: true, data: pendingData }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('[Pending Approvals Error]:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Error al consultar aprobaciones pendientes.', code: 'INTERNAL_SERVER_ERROR' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
