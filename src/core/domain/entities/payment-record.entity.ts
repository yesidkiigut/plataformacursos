import { PaymentStatus } from '../enums/payment-status.enum';

export interface PaymentRecordProperties {
  id: string;
  userId: string;
  referenceNumber: string;
  amount: number;
  status: PaymentStatus;
  receiptUrl?: string | null;
  createdAt: Date;
}

export class PaymentRecord {
  private props: PaymentRecordProperties;

  constructor(props: PaymentRecordProperties) {
    this.props = { ...props };
  }

  public static create(
    data: Omit<PaymentRecordProperties, 'id' | 'status' | 'createdAt'>,
    id: string
  ): PaymentRecord {
    return new PaymentRecord({
      id,
      userId: data.userId,
      referenceNumber: data.referenceNumber.trim(),
      amount: data.amount,
      status: PaymentStatus.PENDING,
      receiptUrl: data.receiptUrl || null,
      createdAt: new Date(),
    });
  }

  public get id(): string {
    return this.props.id;
  }

  public get userId(): string {
    return this.props.userId;
  }

  public get referenceNumber(): string {
    return this.props.referenceNumber;
  }

  public get amount(): number {
    return this.props.amount;
  }

  public get status(): PaymentStatus {
    return this.props.status;
  }

  public get receiptUrl(): string | null | undefined {
    return this.props.receiptUrl;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public approve(): void {
    this.props.status = PaymentStatus.APPROVED;
  }

  public reject(): void {
    this.props.status = PaymentStatus.REJECTED;
  }

  public toJSON(): PaymentRecordProperties {
    return { ...this.props };
  }
}
