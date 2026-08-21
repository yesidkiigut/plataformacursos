import { eq, desc } from 'drizzle-orm';
import { IPaymentRepository } from '../../../core/application/ports/payment.repository.port';
import { PaymentRecord } from '../../../core/domain/entities/payment-record.entity';
import { paymentRecordsTable, PaymentRecordDbRow } from '../../db/schema';
import { AppDatabase } from '../../db/client';
import { PaymentStatus } from '../../../core/domain/enums/payment-status.enum';

export class DrizzlePaymentRepository implements IPaymentRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: PaymentRecordDbRow): PaymentRecord {
    return new PaymentRecord({
      id: row.id,
      userId: row.userId,
      referenceNumber: row.referenceNumber,
      amount: Number(row.amount),
      status: row.status,
      receiptUrl: row.receiptUrl,
      createdAt: row.createdAt,
    });
  }

  public async findById(id: string): Promise<PaymentRecord | null> {
    const rows = await this.db.select().from(paymentRecordsTable).where(eq(paymentRecordsTable.id, id)).limit(1);
    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async findByUserId(userId: string): Promise<PaymentRecord[]> {
    const rows = await this.db
      .select()
      .from(paymentRecordsTable)
      .where(eq(paymentRecordsTable.userId, userId))
      .orderBy(desc(paymentRecordsTable.createdAt));
    return rows.map((r) => this.mapToDomain(r));
  }

  public async findPendingPayments(): Promise<PaymentRecord[]> {
    const rows = await this.db
      .select()
      .from(paymentRecordsTable)
      .where(eq(paymentRecordsTable.status, PaymentStatus.PENDING))
      .orderBy(desc(paymentRecordsTable.createdAt));
    return rows.map((r) => this.mapToDomain(r));
  }

  public async save(payment: PaymentRecord): Promise<void> {
    await this.db.insert(paymentRecordsTable).values({
      id: payment.id,
      userId: payment.userId,
      referenceNumber: payment.referenceNumber,
      amount: payment.amount.toFixed(2),
      status: payment.status,
      receiptUrl: payment.receiptUrl || null,
      createdAt: payment.createdAt,
    });
  }

  public async update(payment: PaymentRecord): Promise<void> {
    await this.db
      .update(paymentRecordsTable)
      .set({
        referenceNumber: payment.referenceNumber,
        amount: payment.amount.toFixed(2),
        status: payment.status,
        receiptUrl: payment.receiptUrl || null,
      })
      .where(eq(paymentRecordsTable.id, payment.id));
  }
}
