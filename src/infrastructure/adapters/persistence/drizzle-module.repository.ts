import { eq, asc } from 'drizzle-orm';
import { IModuleRepository } from '../../../core/application/ports/module.repository.port';
import { Module } from '../../../core/domain/entities/module.entity';
import { modulesTable, ModuleDbRow } from '../../db/schema';
import { AppDatabase } from '../../db/client';

export class DrizzleModuleRepository implements IModuleRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: ModuleDbRow): Module {
    return new Module({
      id: row.id,
      courseId: row.courseId,
      title: row.title,
      order: row.order,
    });
  }

  public async findByCourseId(courseId: string): Promise<Module[]> {
    const rows = await this.db
      .select()
      .from(modulesTable)
      .where(eq(modulesTable.courseId, courseId))
      .orderBy(asc(modulesTable.order));
    return rows.map((r) => this.mapToDomain(r));
  }

  public async findById(id: string): Promise<Module | null> {
    const rows = await this.db.select().from(modulesTable).where(eq(modulesTable.id, id)).limit(1);
    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async save(module: Module): Promise<void> {
    await this.db.insert(modulesTable).values({
      id: module.id,
      courseId: module.courseId,
      title: module.title,
      order: module.order,
    });
  }

  public async update(module: Module): Promise<void> {
    await this.db
      .update(modulesTable)
      .set({
        title: module.title,
        order: module.order,
      })
      .where(eq(modulesTable.id, module.id));
  }

  public async delete(id: string): Promise<void> {
    await this.db.delete(modulesTable).where(eq(modulesTable.id, id));
  }
}
