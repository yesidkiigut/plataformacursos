import { AuditLog } from '../../domain/entities/audit-log.entity';

export interface IAuditLogRepository {
  save(log: AuditLog): Promise<void>;
  findByTargetId(targetId: string): Promise<AuditLog[]>;
  findByActorId(actorId: string): Promise<AuditLog[]>;
}
