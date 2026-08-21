import { eq, and, asc } from 'drizzle-orm';
import { ILessonRepository } from '../../../core/application/ports/lesson.repository.port';
import { Lesson } from '../../../core/domain/entities/lesson.entity';
import { lessonsTable, LessonDbRow } from '../../db/schema';
import { AppDatabase } from '../../db/client';

export class DrizzleLessonRepository implements ILessonRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: LessonDbRow): Lesson {
    return new Lesson({
      id: row.id,
      moduleId: row.moduleId,
      title: row.title,
      slug: row.slug,
      videoUrl: row.videoUrl,
      durationSeconds: row.durationSeconds,
      order: row.order,
      isFreePreview: row.isFreePreview,
    });
  }

  public async findByModuleId(moduleId: string): Promise<Lesson[]> {
    const rows = await this.db
      .select()
      .from(lessonsTable)
      .where(eq(lessonsTable.moduleId, moduleId))
      .orderBy(asc(lessonsTable.order));
    return rows.map((r) => this.mapToDomain(r));
  }

  public async findById(id: string): Promise<Lesson | null> {
    const rows = await this.db.select().from(lessonsTable).where(eq(lessonsTable.id, id)).limit(1);
    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async findBySlug(moduleId: string, slug: string): Promise<Lesson | null> {
    const rows = await this.db
      .select()
      .from(lessonsTable)
      .where(and(eq(lessonsTable.moduleId, moduleId), eq(lessonsTable.slug, slug.toLowerCase().trim())))
      .limit(1);
    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async save(lesson: Lesson): Promise<void> {
    await this.db.insert(lessonsTable).values({
      id: lesson.id,
      moduleId: lesson.moduleId,
      title: lesson.title,
      slug: lesson.slug,
      videoUrl: lesson.videoUrl,
      durationSeconds: lesson.durationSeconds,
      order: lesson.order,
      isFreePreview: lesson.isFreePreview,
    });
  }

  public async update(lesson: Lesson): Promise<void> {
    await this.db
      .update(lessonsTable)
      .set({
        title: lesson.title,
        slug: lesson.slug,
        videoUrl: lesson.videoUrl,
        durationSeconds: lesson.durationSeconds,
        order: lesson.order,
        isFreePreview: lesson.isFreePreview,
      })
      .where(eq(lessonsTable.id, lesson.id));
  }

  public async delete(id: string): Promise<void> {
    await this.db.delete(lessonsTable).where(eq(lessonsTable.id, id));
  }
}
