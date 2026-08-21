import { NextRequest, NextResponse } from 'next/server';
import { CookiesHelper } from '@/infrastructure/security/cookies.helper';
import { container } from '@/infrastructure/container';

export async function POST(request: NextRequest) {
  const refreshToken = CookiesHelper.getRefreshTokenFromRequest(request);

  if (!refreshToken) {
    return NextResponse.json(
      { error: 'Refresh token no proporcionado.', code: 'MISSING_REFRESH_TOKEN' },
      { status: 401 }
    );
  }

  const payload = await container.authService.verifyRefreshToken(refreshToken);
  if (!payload) {
    const response = NextResponse.json(
      { error: 'Refresh token inválido o expirado.', code: 'INVALID_REFRESH_TOKEN' },
      { status: 401 }
    );
    CookiesHelper.clearAuthCookies(response);
    return response;
  }

  // Verificar que el usuario continúe existiendo en la BD
  const user = await container.userRepository.findById(payload.userId);
  if (!user) {
    const response = NextResponse.json(
      { error: 'Usuario no encontrado.', code: 'USER_NOT_FOUND' },
      { status: 404 }
    );
    CookiesHelper.clearAuthCookies(response);
    return response;
  }

  const newTokens = await container.authService.generateTokenPair({
    userId: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
  });

  const response = NextResponse.json({
    success: true,
    data: {
      user: user.toJSON(),
      expiresIn: newTokens.expiresIn,
    },
  });

  CookiesHelper.setAuthCookies(response, newTokens.accessToken, newTokens.refreshToken);
  return response;
}
