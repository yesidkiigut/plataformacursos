import { randomUUID } from 'crypto';
import { User } from '../../domain/entities/user.entity';
import { AuditLog } from '../../domain/entities/audit-log.entity';
import { UserAlreadyExistsError } from '../../domain/errors/domain-errors';
import { IUserRepository } from '../ports/user.repository.port';
import { IAuditLogRepository } from '../ports/audit-log.repository.port';
import { IAuthService } from '../ports/auth.service.port';
import { IEmailService } from '../ports/email.service.port';
import { RegisterUserInput, RegisterUserOutput } from '../dtos/auth.dto';

export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly auditLogRepository: IAuditLogRepository,
    private readonly authService: IAuthService,
    private readonly emailService: IEmailService
  ) {}

  public async execute(input: RegisterUserInput): Promise<RegisterUserOutput> {
    const normalizedEmail = input.email.toLowerCase().trim();

    // 1. Validar unicidad de email
    const exists = await this.userRepository.existsByEmail(normalizedEmail);
    if (exists) {
      throw new UserAlreadyExistsError(normalizedEmail);
    }

    // 2. Hash de contraseña seguro (Argon2 / Bcrypt)
    const passwordHash = await this.authService.hashPassword(input.password);

    // 3. Crear entidad User con estado inicial PENDING_APPROVAL
    const userId = randomUUID();
    const newUser = User.create(
      {
        email: normalizedEmail,
        fullName: input.fullName,
        passwordHash,
      },
      userId
    );

    // 4. Persistir usuario
    await this.userRepository.save(newUser);

    // 5. Registrar evento de auditoría
    const auditLog = AuditLog.create(
      {
        actorId: newUser.id,
        action: 'USER_REGISTERED',
        targetId: newUser.id,
        metadata: {
          email: newUser.email,
          role: newUser.role,
          status: newUser.status,
        },
        ipAddress: input.ipAddress || null,
      },
      randomUUID()
    );
    await this.auditLogRepository.save(auditLog);

    // 6. Notificar por correo transaccional (ESP) que la cuenta fue creada y requiere activación
    try {
      await this.emailService.sendPendingApprovalNotification({
        to: newUser.email,
        fullName: newUser.fullName,
      });
    } catch (emailErr) {
      // Registrar log de falla en auditoría sin romper la transacción del registro
      const failedEmailAudit = AuditLog.create(
        {
          actorId: null,
          action: 'EMAIL_DISPATCH_FAILED',
          targetId: newUser.id,
          metadata: {
            reason: emailErr instanceof Error ? emailErr.message : 'Unknown email error',
            type: 'PENDING_APPROVAL_NOTIFICATION',
          },
          ipAddress: input.ipAddress || null,
        },
        randomUUID()
      );
      await this.auditLogRepository.save(failedEmailAudit);
    }

    return {
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
      status: newUser.status,
      createdAt: newUser.createdAt,
      message: 'Usuario registrado exitosamente. Tu cuenta está en estado pendiente de aprobación manual por un Administrador.',
    };
  }
}
