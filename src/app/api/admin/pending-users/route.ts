import { NextRequest, NextResponse } from 'next/server';
import { AuthGuard } from '@/infrastructure/security/auth.guard';
import { db } from '@/infrastructure/db/client';
import { usersTable } from '@/infrastructure/db/schema';
import { eq, desc } from 'drizzle-orm';
import { UserStatus } from '@/core/domain/enums/user-status.enum';

export async function GET(request: NextRequest) {
  // 1. RBAC Guard: Solo administradores
  const guard = await AuthGuard.requireAdmin(request);
  if (!guard.authenticated || !guard.user) {
    return guard.errorResponse!;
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

    return NextResponse.json({
      success: true,
      data: pendingUsers,
    });
  } catch (error) {
    console.error('[Admin Pending Users Error]:', error);
    return NextResponse.json(
      { error: 'Error al consultar la lista de usuarios pendientes.', code: 'INTERNAL_SERVER_ERROR' },
      { status: 500 }
    );
  }
}
