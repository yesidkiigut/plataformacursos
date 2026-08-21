import { eq } from 'drizzle-orm';
import { IModuleResourceRepository } from '../../../core/application/ports/module-resource.repository.port';
import { ModuleResource, FileResourceType } from '../../../core/domain/entities/module-resource.entity';
import { moduleResourcesTable, ModuleResourceDbRow } from '../../db/schema';
import { AppDatabase } from '../../db/client';

export class DrizzleModuleResourceRepository implements IModuleResourceRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: ModuleResourceDbRow): ModuleResource {
    return new ModuleResource({
      id: row.id,
      moduleId: row.moduleId,
      title: row.title,
      fileUrl: row.fileUrl,
      fileType: row.fileType as FileResourceType,
      fileSizeBytes: row.fileSizeBytes,
      createdAt: row.createdAt,
    });
  }

  public async findByModuleId(moduleId: string): Promise<ModuleResource[]> {
    const rows = await this.db
      .select()
      .from(moduleResourcesTable)
      .where(eq(moduleResourcesTable.moduleId, moduleId));
    return rows.map((r) => this.mapToDomain(r));
  }

  public async findById(id: string): Promise<ModuleResource | null> {
    const rows = await this.db
      .select()
      .from(moduleResourcesTable)
      .where(eq(moduleResourcesTable.id, id))
      .limit(1);
    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async save(resource: ModuleResource): Promise<void> {
    await this.db.insert(moduleResourcesTable).values({
      id: resource.id,
      moduleId: resource.moduleId,
      title: resource.title,
      fileUrl: resource.fileUrl,
      fileType: resource.fileType,
      fileSizeBytes: resource.fileSizeBytes || null,
      createdAt: resource.createdAt,
    });
  }

  public async delete(id: string): Promise<void> {
    await this.db.delete(moduleResourcesTable).where(eq(moduleResourcesTable.id, id));
  }
}
