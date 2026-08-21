import { NextRequest, NextResponse } from 'next/server';
import { CookiesHelper } from './cookies.helper';
import { TokenPayload } from '../../core/application/ports/auth.service.port';
import { UserRole } from '../../core/domain/enums/user-role.enum';
import { UserStatus } from '../../core/domain/enums/user-status.enum';
import { container } from '../container';

export interface GuardResult {
  authenticated: boolean;
  user: TokenPayload | null;
  errorResponse?: NextResponse;
}

export class AuthGuard {
  public static async authenticate(request: NextRequest): Promise<GuardResult> {
    const token = CookiesHelper.getAccessTokenFromRequest(request);

    if (!token) {
      return {
        authenticated: false,
        user: null,
        errorResponse: NextResponse.json(
          {
            error: 'No autenticado. Token de acceso ausente.',
            code: 'UNAUTHENTICATED',
          },
          { status: 401 }
        ),
      };
    }

    const payload = await container.authService.verifyAccessToken(token);

    if (!payload) {
      return {
        authenticated: false,
        user: null,
        errorResponse: NextResponse.json(
          {
            error: 'Token inválido o expirado.',
            code: 'INVALID_TOKEN',
          },
          { status: 401 }
        ),
      };
    }

    return {
      authenticated: true,
      user: payload,
    };
  }

  public static async requireAdmin(request: NextRequest): Promise<GuardResult> {
    const authResult = await this.authenticate(request);
    if (!authResult.authenticated || !authResult.user) {
      return authResult;
    }

    if (authResult.user.role !== UserRole.ADMIN) {
      return {
        authenticated: false,
        user: authResult.user,
        errorResponse: NextResponse.json(
          {
            error: 'Acceso denegado. Se requieren privilegios de Administrador.',
            code: 'FORBIDDEN_ADMIN_REQUIRED',
          },
          { status: 403 }
        ),
      };
    }

    return authResult;
  }

  public static async requireActiveUser(request: NextRequest): Promise<GuardResult> {
    const authResult = await this.authenticate(request);
    if (!authResult.authenticated || !authResult.user) {
      return authResult;
    }

    if (authResult.user.status !== UserStatus.ACTIVE && authResult.user.role !== UserRole.ADMIN) {
      return {
        authenticated: false,
        user: authResult.user,
        errorResponse: NextResponse.json(
          {
            error: `Tu cuenta está en estado '${authResult.user.status}'. No tienes acceso al contenido hasta que un Administrador apruebe tu cuenta.`,
            code: 'ACCOUNT_NOT_ACTIVE',
            status: authResult.user.status,
          },
          { status: 403 }
        ),
      };
    }

    return authResult;
  }
}
