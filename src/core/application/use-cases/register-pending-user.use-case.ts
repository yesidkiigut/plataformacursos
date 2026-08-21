import { randomUUID } from 'crypto';
import { User } from '../../domain/entities/user.entity';
import { PaymentRecord } from '../../domain/entities/payment-record.entity';
import { UserAlreadyExistsError } from '../../domain/errors/domain-errors';
import { IUserRepository } from '../ports/user.repository.port';
import { IPaymentRepository } from '../ports/payment.repository.port';
import { IAuthService } from '../ports/auth.service.port';
import { IEmailService } from '../ports/email.service.port';
import { RegisterPendingUserInput, RegisterPendingUserOutput } from '../dtos/elearning.dto';

export class RegisterPendingUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly paymentRepository: IPaymentRepository,
    private readonly authService: IAuthService,
    private readonly emailService: IEmailService
  ) {}

  public async execute(input: RegisterPendingUserInput): Promise<RegisterPendingUserOutput> {
    const normalizedEmail = input.email.toLowerCase().trim();

    // 1. Validar si el email ya existe
    const exists = await this.userRepository.existsByEmail(normalizedEmail);
    if (exists) {
      throw new UserAlreadyExistsError(normalizedEmail);
    }

    // 2. Hashing criptográfico de contraseña (Bcrypt costo 12 / Argon2)
    const passwordHash = await this.authService.hashPassword(input.password);

    // 3. Crear entidad User con estado PENDING_APPROVAL
    const userId = randomUUID();
    const newUser = User.create(
      {
        email: normalizedEmail,
        fullName: input.fullName,
        passwordHash,
        documentType: input.documentType,
        documentNumber: input.documentNumber,
        phone: input.phone,
        address: input.address,
      },
      userId
    );
    await this.userRepository.save(newUser);

    // 4. Crear PaymentRecord con estado PENDING
    const paymentId = randomUUID();
    const paymentRecord = PaymentRecord.create(
      {
        userId: newUser.id,
        referenceNumber: input.referenceNumber,
        amount: input.amount,
        receiptUrl: input.receiptUrl || null,
      },
      paymentId
    );
    await this.paymentRepository.save(paymentRecord);

    // 5. Enviar notificación por correo transaccional vía ESP
    try {
      await this.emailService.sendPendingApprovalNotification({
        to: newUser.email,
        fullName: newUser.fullName,
      });
    } catch (err) {
      console.error('[RegisterPendingUser] Error al enviar email transaccional:', err);
    }

    return {
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        status: newUser.status,
        createdAt: newUser.createdAt,
      },
      payment: {
        id: paymentRecord.id,
        referenceNumber: paymentRecord.referenceNumber,
        amount: paymentRecord.amount,
        status: paymentRecord.status,
        receiptUrl: paymentRecord.receiptUrl,
        createdAt: paymentRecord.createdAt,
      },
      message: 'Registro exitoso. Tu cuenta y comprobante de pago están pendientes de validación manual por un Administrador.',
    };
  }
}
