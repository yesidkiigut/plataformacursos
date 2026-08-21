import { eq, desc } from 'drizzle-orm';
import { IContentRepository } from '../../../core/application/ports/content.repository.port';
import { ExclusiveContent } from '../../../core/domain/entities/content.entity';
import { exclusiveContentsTable, ExclusiveContentDbRow } from '../schema';
import { AppDatabase } from '../client';

export class DrizzleContentRepository implements IContentRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: ExclusiveContentDbRow): ExclusiveContent {
    return new ExclusiveContent({
      id: row.id,
      title: row.title,
      body: row.body,
      isPublished: row.isPublished,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  public async findAllPublished(): Promise<ExclusiveContent[]> {
    const rows = await this.db
      .select()
      .from(exclusiveContentsTable)
      .where(eq(exclusiveContentsTable.isPublished, true))
      .orderBy(desc(exclusiveContentsTable.createdAt));

    return rows.map((r) => this.mapToDomain(r));
  }

  public async findById(id: string): Promise<ExclusiveContent | null> {
    const rows = await this.db
      .select()
      .from(exclusiveContentsTable)
      .where(eq(exclusiveContentsTable.id, id))
      .limit(1);

    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async save(content: ExclusiveContent): Promise<void> {
    await this.db.insert(exclusiveContentsTable).values({
      id: content.id,
      title: content.title,
      body: content.body,
      isPublished: content.isPublished,
      createdAt: content.createdAt,
      updatedAt: content.updatedAt,
    });
  }
}
