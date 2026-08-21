export interface AuditLogProperties {
  id: string;
  actorId: string | null;
  action: string;
  targetId: string | null;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  createdAt: Date;
}

export class AuditLog {
  private props: AuditLogProperties;

  constructor(props: AuditLogProperties) {
    this.props = { ...props };
  }

  public static create(
    data: Omit<AuditLogProperties, 'id' | 'createdAt'>,
    id: string
  ): AuditLog {
    return new AuditLog({
      id,
      actorId: data.actorId,
      action: data.action,
      targetId: data.targetId,
      metadata: data.metadata || {},
      ipAddress: data.ipAddress,
      createdAt: new Date(),
    });
  }

  public get id(): string {
    return this.props.id;
  }

  public get actorId(): string | null {
    return this.props.actorId;
  }

  public get action(): string {
    return this.props.action;
  }

  public get targetId(): string | null {
    return this.props.targetId;
  }

  public get metadata(): Record<string, unknown> {
    return this.props.metadata;
  }

  public get ipAddress(): string | null {
    return this.props.ipAddress;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public toJSON(): AuditLogProperties {
    return { ...this.props };
  }
}
