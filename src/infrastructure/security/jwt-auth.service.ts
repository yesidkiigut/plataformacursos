import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { IAuthService, TokenPayload, AuthTokens } from '../../core/application/ports/auth.service.port';
import { UserRole } from '../../core/domain/enums/user-role.enum';
import { UserStatus } from '../../core/domain/enums/user-status.enum';

export class JwtAuthService implements IAuthService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly saltRounds: number = 12;
  private readonly accessExpiresInSec: number = 15 * 60; // 15 minutos
  private readonly refreshExpiresInSec: number = 7 * 24 * 60 * 60; // 7 días

  constructor() {
    this.accessSecret = process.env.JWT_ACCESS_SECRET || 'dev-super-secure-access-secret-minimum-32-chars-length!';
    this.refreshSecret = process.env.JWT_REFRESH_SECRET || 'dev-super-secure-refresh-secret-minimum-32-chars-length!';

    if (process.env.NODE_ENV === 'production') {
      if (this.accessSecret.includes('dev-super-secure') || this.refreshSecret.includes('dev-super-secure')) {
        throw new Error('FATAL SECURITY: Secretos JWT por defecto detectados en entorno de producción.');
      }
    }
  }

  public async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(this.saltRounds);
    return bcrypt.hash(password, salt);
  }

  public async comparePasswords(plain: string, hashed: string): Promise<boolean> {
    try {
      return await bcrypt.compare(plain, hashed);
    } catch {
      return false;
    }
  }

  public async generateTokenPair(payload: TokenPayload): Promise<AuthTokens> {
    const plainPayload = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      status: payload.status,
    };

    const accessToken = jwt.sign(plainPayload, this.accessSecret, {
      expiresIn: this.accessExpiresInSec,
      algorithm: 'HS256',
    });

    const refreshToken = jwt.sign(plainPayload, this.refreshSecret, {
      expiresIn: this.refreshExpiresInSec,
      algorithm: 'HS256',
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: this.accessExpiresInSec,
    };
  }

  public async verifyAccessToken(token: string): Promise<TokenPayload | null> {
    try {
      const decoded = jwt.verify(token, this.accessSecret, {
        algorithms: ['HS256'],
      }) as jwt.JwtPayload;

      if (!decoded || !decoded.userId || !decoded.role || !decoded.status) {
        return null;
      }

      return {
        userId: decoded.userId as string,
        email: decoded.email as string,
        role: decoded.role as UserRole,
        status: decoded.status as UserStatus,
      };
    } catch {
      return null;
    }
  }

  public async verifyRefreshToken(token: string): Promise<TokenPayload | null> {
    try {
      const decoded = jwt.verify(token, this.refreshSecret, {
        algorithms: ['HS256'],
      }) as jwt.JwtPayload;

      if (!decoded || !decoded.userId || !decoded.role || !decoded.status) {
        return null;
      }

      return {
        userId: decoded.userId as string,
        email: decoded.email as string,
        role: decoded.role as UserRole,
        status: decoded.status as UserStatus,
      };
    } catch {
      return null;
    }
  }
}
