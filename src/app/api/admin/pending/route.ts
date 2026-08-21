import { NextRequest, NextResponse } from 'next/server';
import { AuthGuard } from '@/infrastructure/security/auth.guard';
import { container } from '@/infrastructure/container';

export async function GET(request: NextRequest) {
  const guard = await AuthGuard.requireAdmin(request);
  if (!guard.authenticated || !guard.user) {
    return guard.errorResponse!;
  }

  try {
    const data = await container.getPendingUsersAndPaymentsUseCase.execute(guard.user.userId);
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error('[Admin Pending Route Error]:', error);
    return NextResponse.json({ error: 'Error al consultar registros pendientes.', code: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}
