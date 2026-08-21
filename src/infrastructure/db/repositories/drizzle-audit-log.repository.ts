import { eq, desc } from 'drizzle-orm';
import { IAuditLogRepository } from '../../../core/application/ports/audit-log.repository.port';
import { AuditLog } from '../../../core/domain/entities/audit-log.entity';
import { auditLogsTable, AuditLogDbRow } from '../schema';
import { AppDatabase } from '../client';

export class DrizzleAuditLogRepository implements IAuditLogRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: AuditLogDbRow): AuditLog {
    return new AuditLog({
      id: row.id,
      actorId: row.actorId,
      action: row.action,
      targetId: row.targetId,
      metadata: (row.metadata as Record<string, unknown>) || {},
      ipAddress: row.ipAddress,
      createdAt: row.createdAt,
    });
  }

  public async save(log: AuditLog): Promise<void> {
    await this.db.insert(auditLogsTable).values({
      id: log.id,
      actorId: log.actorId,
      action: log.action,
      targetId: log.targetId,
      metadata: log.metadata,
      ipAddress: log.ipAddress,
      createdAt: log.createdAt,
    });
  }

  public async findByTargetId(targetId: string): Promise<AuditLog[]> {
    const rows = await this.db
      .select()
      .from(auditLogsTable)
      .where(eq(auditLogsTable.targetId, targetId))
      .orderBy(desc(auditLogsTable.createdAt));

    return rows.map((r) => this.mapToDomain(r));
  }

  public async findByActorId(actorId: string): Promise<AuditLog[]> {
    const rows = await this.db
      .select()
      .from(auditLogsTable)
      .where(eq(auditLogsTable.actorId, actorId))
      .orderBy(desc(auditLogsTable.createdAt));

    return rows.map((r) => this.mapToDomain(r));
  }
}
