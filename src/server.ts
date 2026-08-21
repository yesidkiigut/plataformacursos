import http from 'http';
import { container } from './infrastructure/container';
import {
  RegisterUserSchema,
  LoginUserSchema,
  CreateCourseSchema,
} from './infrastructure/adapters/validation/zod-schemas';
import { ApproveUserSchema } from './infrastructure/validation/schemas';
import { authRouteRateLimiter, adminRouteRateLimiter } from './infrastructure/security/rate-limiter';
import { COOKIE_NAMES } from './infrastructure/security/cookies.helper';
import { UserRole } from './core/domain/enums/user-role.enum';
import { DomainError } from './core/domain/errors/domain-errors';

const PORT = parseInt(process.env.PORT || '4000', 10);

function parseCookies(cookieHeader?: string): Record<string, string> {
  const list: Record<string, string> = {};
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach((cookie) => {
    const parts = cookie.split('=');
    if (parts.length === 2) {
      list[parts[0].trim()] = decodeURIComponent(parts[1].trim());
    }
  });
  return list;
}

function sendJson(res: http.ServerResponse, status: number, data: unknown, setCookies?: string[]) {
  const headers: Record<string, string | string[]> = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': process.env.APP_URL || 'http://localhost:3000',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  if (setCookies && setCookies.length > 0) {
    headers['Set-Cookie'] = setCookies;
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}

async function getBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host}`);
  const pathname = url.pathname;
  const method = req.method?.toUpperCase();
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || req.socket.remoteAddress || '127.0.0.1';
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAMES.ACCESS_TOKEN] || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': process.env.APP_URL || 'http://localhost:3000',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  try {
    // 1. POST /api/auth/register
    if (pathname === '/api/auth/register' && method === 'POST') {
      const rateLimit = authRouteRateLimiter.check(`register:${ip}`);
      if (!rateLimit.allowed) {
        return sendJson(res, 429, { error: 'Demasiadas solicitudes.', code: 'RATE_LIMIT_EXCEEDED' });
      }

      const body = await getBody(req);
      const validation = RegisterUserSchema.safeParse(body);
      if (!validation.success) {
        return sendJson(res, 400, {
          error: 'Datos de registro inválidos.',
          code: 'VALIDATION_ERROR',
          details: validation.error.flatten().fieldErrors,
        });
      }

      const result = await container.registerPendingUserUseCase.execute({
        email: validation.data.email,
        password: validation.data.password,
        fullName: validation.data.fullName,
        referenceNumber: body.referenceNumber || 'REF-DEFAULT-PENDING',
        amount: body.amount ? Number(body.amount) : 49.99,
        receiptUrl: body.receiptUrl || null,
        ipAddress: ip,
      });

      return sendJson(res, 201, { success: true, data: result });
    }

    // 2. POST /api/auth/login
    if (pathname === '/api/auth/login' && method === 'POST') {
      const rateLimit = authRouteRateLimiter.check(`login:${ip}`);
      if (!rateLimit.allowed) {
        return sendJson(res, 429, { error: 'Demasiados intentos.', code: 'RATE_LIMIT_EXCEEDED' });
      }

      const body = await getBody(req);
      const validation = LoginUserSchema.safeParse(body);
      if (!validation.success) {
        return sendJson(res, 400, {
          error: 'Credenciales inválidas.',
          code: 'VALIDATION_ERROR',
          details: validation.error.flatten().fieldErrors,
        });
      }

      const result = await container.authenticateUserUseCase.execute({
        email: validation.data.email,
        password: validation.data.password,
        ipAddress: ip,
      });

      const isProd = process.env.NODE_ENV === 'production';
      const cookieHeader = [
        `${COOKIE_NAMES.ACCESS_TOKEN}=${result.accessToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=900${isProd ? '; Secure' : ''}`,
        `${COOKIE_NAMES.REFRESH_TOKEN}=${result.refreshToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800${isProd ? '; Secure' : ''}`,
      ];

      return sendJson(res, 200, { success: true, data: { user: result.user, expiresIn: result.expiresIn } }, cookieHeader);
    }

    // 3. POST /api/auth/logout
    if (pathname === '/api/auth/logout' && method === 'POST') {
      const cookieHeader = [
        `${COOKIE_NAMES.ACCESS_TOKEN}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`,
        `${COOKIE_NAMES.REFRESH_TOKEN}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`,
      ];
      return sendJson(res, 200, { success: true, message: 'Sesión cerrada exitosamente.' }, cookieHeader);
    }

    // 4. GET /api/admin/pending (o pending-users)
    if ((pathname === '/api/admin/pending' || pathname === '/api/admin/pending-users') && method === 'GET') {
      if (!token) return sendJson(res, 401, { error: 'No autenticado.', code: 'UNAUTHENTICATED' });

      const user = await container.authService.verifyAccessToken(token);
      if (!user || user.role !== UserRole.ADMIN) {
        return sendJson(res, 403, { error: 'Acceso denegado. Rol ADMIN requerido.', code: 'FORBIDDEN' });
      }

      const pendingData = await container.getPendingUsersAndPaymentsUseCase.execute(user.userId);
      return sendJson(res, 200, { success: true, data: pendingData });
    }

    // 5. POST /api/admin/approve-user
    if (pathname === '/api/admin/approve-user' && method === 'POST') {
      const rateLimit = adminRouteRateLimiter.check(`admin:${ip}`);
      if (!rateLimit.allowed) {
        return sendJson(res, 429, { error: 'Demasiadas solicitudes.', code: 'RATE_LIMIT_EXCEEDED' });
      }

      if (!token) return sendJson(res, 401, { error: 'No autenticado.', code: 'UNAUTHENTICATED' });
      const user = await container.authService.verifyAccessToken(token);
      if (!user || user.role !== UserRole.ADMIN) {
        return sendJson(res, 403, { error: 'Acceso denegado. Rol ADMIN requerido.', code: 'FORBIDDEN' });
      }

      const body = await getBody(req);
      const validation = ApproveUserSchema.safeParse(body);
      if (!validation.success) {
        return sendJson(res, 400, {
          error: 'Parámetros inválidos.',
          code: 'VALIDATION_ERROR',
          details: validation.error.flatten().fieldErrors,
        });
      }

      const result = await container.manualApproveUserUseCase.execute({
        adminUserId: user.userId,
        targetUserId: validation.data.targetUserId,
        reason: validation.data.reason,
        ipAddress: ip,
      });

      return sendJson(res, 200, {
        success: true,
        message: 'Usuario aprobado y activado exitosamente.',
        data: result,
      });
    }

    // 6. POST /api/admin/courses
    if (pathname === '/api/admin/courses' && method === 'POST') {
      if (!token) return sendJson(res, 401, { error: 'No autenticado.', code: 'UNAUTHENTICATED' });
      const user = await container.authService.verifyAccessToken(token);
      if (!user || user.role !== UserRole.ADMIN) {
        return sendJson(res, 403, { error: 'Acceso denegado. Rol ADMIN requerido.', code: 'FORBIDDEN' });
      }

      const body = await getBody(req);
      const validation = CreateCourseSchema.safeParse(body);
      if (!validation.success) {
        return sendJson(res, 400, {
          error: 'Datos de curso inválidos.',
          code: 'VALIDATION_ERROR',
          details: validation.error.flatten().fieldErrors,
        });
      }

      const result = await container.createCourseUseCase.execute({
        adminUserId: user.userId,
        title: validation.data.title,
        slug: validation.data.slug,
        description: validation.data.description,
        thumbnailUrl: validation.data.thumbnailUrl,
        isPublished: validation.data.isPublished,
      });

      return sendJson(res, 201, { success: true, data: result });
    }

    // 7. POST /api/admin/courses/:id/modules
    const moduleMatch = pathname.match(/^\/api\/admin\/courses\/([^/]+)\/modules$/);
    if (moduleMatch && method === 'POST') {
      const courseId = moduleMatch[1];
      if (!token) return sendJson(res, 401, { error: 'No autenticado.', code: 'UNAUTHENTICATED' });
      const user = await container.authService.verifyAccessToken(token);
      if (!user || user.role !== UserRole.ADMIN) {
        return sendJson(res, 403, { error: 'Acceso denegado. Rol ADMIN requerido.', code: 'FORBIDDEN' });
      }

      const body = await getBody(req);
      const result = await container.createModuleAndLessonsUseCase.execute({
        adminUserId: user.userId,
        courseId,
        moduleTitle: body.moduleTitle,
        moduleOrder: body.moduleOrder || 1,
        lessons: body.lessons || [],
      });

      return sendJson(res, 201, { success: true, data: result });
    }

    // 8. GET /api/courses/:courseSlug/lessons/:lessonSlug
    const lessonMatch = pathname.match(/^\/api\/courses\/([^/]+)\/lessons\/([^/]+)$/);
    if (lessonMatch && method === 'GET') {
      const courseSlug = lessonMatch[1];
      const lessonSlug = lessonMatch[2];

      let userId = null;
      if (token) {
        const decoded = await container.authService.verifyAccessToken(token);
        if (decoded) userId = decoded.userId;
      }

      const result = await container.getLessonPlaybackDetailsUseCase.execute({
        courseSlug,
        lessonSlug,
        userId,
      });

      return sendJson(res, 200, { success: true, data: result });
    }

    // Default 404
    return sendJson(res, 404, { error: 'Ruta no encontrada.', code: 'NOT_FOUND' });
  } catch (error) {
    if (error instanceof DomainError) {
      return sendJson(res, error.statusCode, { error: error.message, code: error.errorCode });
    }
    console.error('[API Server Error]:', error);
    return sendJson(res, 500, { error: 'Error interno del servidor.', code: 'INTERNAL_SERVER_ERROR' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 [BACKEND CORE] Servidor Hexagonal E-Learning ejecutándose en http://0.0.0.0:${PORT}`);
});
