import { NextResponse, NextRequest } from 'next/server';

export const COOKIE_NAMES = {
  ACCESS_TOKEN: 'app_access_token',
  REFRESH_TOKEN: 'app_refresh_token',
} as const;

export class CookiesHelper {
  private static isProduction = process.env.NODE_ENV === 'production';

  public static setAuthCookies(
    response: NextResponse,
    accessToken: string,
    refreshToken: string
  ): void {
    // Access Token Cookie (15 min)
    response.cookies.set(COOKIE_NAMES.ACCESS_TOKEN, accessToken, {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: 'strict',
      path: '/',
      maxAge: 15 * 60, // 15 minutos
    });

    // Refresh Token Cookie (7 días)
    response.cookies.set(COOKIE_NAMES.REFRESH_TOKEN, refreshToken, {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 días
    });
  }

  public static clearAuthCookies(response: NextResponse): void {
    response.cookies.delete(COOKIE_NAMES.ACCESS_TOKEN);
    response.cookies.delete(COOKIE_NAMES.REFRESH_TOKEN);
  }

  public static getAccessTokenFromRequest(request: NextRequest): string | null {
    const cookie = request.cookies.get(COOKIE_NAMES.ACCESS_TOKEN);
    if (cookie?.value) return cookie.value;

    const authHeader = request.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7).trim();
    }

    return null;
  }

  public static getRefreshTokenFromRequest(request: NextRequest): string | null {
    const cookie = request.cookies.get(COOKIE_NAMES.REFRESH_TOKEN);
    return cookie?.value || null;
  }
}
