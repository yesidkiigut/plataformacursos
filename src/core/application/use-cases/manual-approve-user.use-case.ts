import { UserNotFoundError, UnauthorizedError } from '../../domain/errors/domain-errors';
import { IUserRepository } from '../ports/user.repository.port';
import { IPaymentRepository } from '../ports/payment.repository.port';
import { IEmailService } from '../ports/email.service.port';
import { ManualApproveUserInput, ManualApproveUserOutput } from '../dtos/elearning.dto';

export class ManualApproveUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly paymentRepository: IPaymentRepository,
    private readonly emailService: IEmailService
  ) {}

  public async execute(input: ManualApproveUserInput): Promise<ManualApproveUserOutput> {
    // 1. Validar que el autor tenga rol ADMIN
    const admin = await this.userRepository.findById(input.adminUserId);
    if (!admin || !admin.isAdmin()) {
      throw new UnauthorizedError('Solo los administradores pueden realizar la aprobación manual de usuarios.');
    }

    // 2. Buscar usuario objetivo
    const targetUser = await this.userRepository.findById(input.targetUserId);
    if (!targetUser) {
      throw new UserNotFoundError(input.targetUserId);
    }

    // 3. Activar usuario
    targetUser.activate();
    await this.userRepository.update(targetUser);

    // 4. Aprobar PaymentRecord asociado si existe
    let targetPayment = null;
    if (input.paymentId) {
      targetPayment = await this.paymentRepository.findById(input.paymentId);
    } else {
      const userPayments = await this.paymentRepository.findByUserId(targetUser.id);
      targetPayment = userPayments.length > 0 ? userPayments[0] : null;
    }

    if (targetPayment) {
      targetPayment.approve();
      await this.paymentRepository.update(targetPayment);
    }

    // 5. Disparar correo transaccional de bienvenida y activación exitosa vía ESP
    try {
      await this.emailService.sendAccountActivatedNotification({
        to: targetUser.email,
        fullName: targetUser.fullName,
      });
    } catch (err) {
      console.error('[ManualApproveUser] Error al enviar email de activación:', err);
    }

    return {
      userId: targetUser.id,
      userEmail: targetUser.email,
      newStatus: targetUser.status,
      paymentId: targetPayment?.id,
      paymentStatus: targetPayment?.status,
      approvedAt: targetUser.updatedAt,
      approvedBy: admin.email,
    };
  }
}
