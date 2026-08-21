import { PaymentRecord } from '../../domain/entities/payment-record.entity';

export interface IPaymentRepository {
  findById(id: string): Promise<PaymentRecord | null>;
  findByUserId(userId: string): Promise<PaymentRecord[]>;
  findPendingPayments(): Promise<PaymentRecord[]>;
  save(payment: PaymentRecord): Promise<void>;
  update(payment: PaymentRecord): Promise<void>;
}
