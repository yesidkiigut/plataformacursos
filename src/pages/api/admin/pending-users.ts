import type { APIRoute } from 'astro';
import { COOKIE_NAMES } from '../../../infrastructure/security/cookies.helper';
import { UserRole } from '../../../core/domain/enums/user-role.enum';
import { UserStatus } from '../../../core/domain/enums/user-status.enum';
import { db } from '../../../infrastructure/db/client';
import { usersTable } from '../../../infrastructure/db/schema';
import { eq, desc } from 'drizzle-orm';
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
    const pendingUsers = await db
      .select({
        id: usersTable.id,
        email: usersTable.email,
        fullName: usersTable.fullName,
        role: usersTable.role,
        status: usersTable.status,
        createdAt: usersTable.createdAt,
      })
      .from(usersTable)
      .where(eq(usersTable.status, UserStatus.PENDING_APPROVAL))
      .orderBy(desc(usersTable.createdAt));

    return new Response(
      JSON.stringify({ success: true, data: pendingUsers }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[Pending Users Error]:', error);
    return new Response(
      JSON.stringify({ error: 'Error al consultar usuarios pendientes.', code: 'INTERNAL_SERVER_ERROR' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
