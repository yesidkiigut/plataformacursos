import { UnauthorizedError } from '../../domain/errors/domain-errors';
import { IUserRepository } from '../ports/user.repository.port';
import { IPaymentRepository } from '../ports/payment.repository.port';

export class GetPendingUsersAndPaymentsUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly paymentRepository: IPaymentRepository
  ) {}

  public async execute(adminUserId: string) {
    const admin = await this.userRepository.findById(adminUserId);
    if (!admin || !admin.isAdmin()) {
      throw new UnauthorizedError('Acceso denegado. Se requieren permisos de Administrador.');
    }

    const pendingUsers = await this.userRepository.findPendingUsers();
    const pendingPayments = await this.paymentRepository.findPendingPayments();

    const paymentMap = new Map(pendingPayments.map((p) => [p.userId, p]));

    return pendingUsers.map((user) => {
      const payment = paymentMap.get(user.id);
      return {
        user: user.toJSON(),
        payment: payment ? payment.toJSON() : null,
      };
    });
  }
}
