import { randomUUID } from 'crypto';
import { InvalidCredentialsError } from '../../domain/errors/domain-errors';
import { IUserRepository } from '../ports/user.repository.port';
import { IAuditLogRepository } from '../ports/audit-log.repository.port';
import { IAuthService } from '../ports/auth.service.port';
import { AuditLog } from '../../domain/entities/audit-log.entity';
import { AuthenticateUserInput, AuthenticateUserOutput } from '../dtos/auth.dto';

export class AuthenticateUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly auditLogRepository: IAuditLogRepository,
    private readonly authService: IAuthService
  ) {}

  public async execute(input: AuthenticateUserInput): Promise<AuthenticateUserOutput> {
    const normalizedEmail = input.email.toLowerCase().trim();

    // 1. Buscar usuario
    const user = await this.userRepository.findByEmail(normalizedEmail);
    if (!user) {
      // Mitigación de timing attack: comparar contra un hash dummy si el usuario no existe
      await this.authService.comparePasswords(
        input.password,
        '$2a$10$abcdefghijklmnopqrstuv'
      );
      throw new InvalidCredentialsError();
    }

    // 2. Comparar contraseñas
    const isPasswordValid = await this.authService.comparePasswords(
      input.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      // Registrar intento fallido
      const failedAudit = AuditLog.create(
        {
          actorId: user.id,
          action: 'LOGIN_FAILED_INVALID_PASSWORD',
          targetId: user.id,
          metadata: { email: user.email },
          ipAddress: input.ipAddress || null,
        },
        randomUUID()
      );
      await this.auditLogRepository.save(failedAudit);

      throw new InvalidCredentialsError();
    }

    // 3. Generar par de tokens
    const tokens = await this.authService.generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    });

    // 4. Registrar éxito de login en auditoría
    const successAudit = AuditLog.create(
      {
        actorId: user.id,
        action: 'LOGIN_SUCCESS',
        targetId: user.id,
        metadata: {
          role: user.role,
          status: user.status,
        },
        ipAddress: input.ipAddress || null,
      },
      randomUUID()
    );
    await this.auditLogRepository.save(successAudit);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: tokens.expiresIn,
    };
  }
}
