import { NextResponse } from 'next/server';
import { CookiesHelper } from '@/infrastructure/security/cookies.helper';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: 'Sesión cerrada exitosamente.',
  });

  CookiesHelper.clearAuthCookies(response);
  return response;
}
