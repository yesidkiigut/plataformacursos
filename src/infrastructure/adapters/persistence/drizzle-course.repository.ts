import { eq, desc } from 'drizzle-orm';
import { ICourseRepository } from '../../../core/application/ports/course.repository.port';
import { Course } from '../../../core/domain/entities/course.entity';
import { coursesTable, CourseDbRow } from '../../db/schema';
import { AppDatabase } from '../../db/client';

export class DrizzleCourseRepository implements ICourseRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: CourseDbRow): Course {
    return new Course({
      id: row.id,
      title: row.title,
      slug: row.slug,
      description: row.description,
      thumbnailUrl: row.thumbnailUrl,
      isPublished: row.isPublished,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  public async findAll(onlyPublished = true): Promise<Course[]> {
    try {
      const query = this.db.select().from(coursesTable);
      const rows = onlyPublished
        ? await query.where(eq(coursesTable.isPublished, true)).orderBy(desc(coursesTable.createdAt))
        : await query.orderBy(desc(coursesTable.createdAt));
      return rows.map((r) => this.mapToDomain(r));
    } catch (error) {
      console.warn('[CourseRepository] Error al consultar cursos:', error);
      return [];
    }
  }

  public async findById(id: string): Promise<Course | null> {
    try {
      const rows = await this.db.select().from(coursesTable).where(eq(coursesTable.id, id)).limit(1);
      if (!rows || rows.length === 0) return null;
      return this.mapToDomain(rows[0]);
    } catch {
      return null;
    }
  }

  public async findBySlug(slug: string): Promise<Course | null> {
    try {
      const rows = await this.db.select().from(coursesTable).where(eq(coursesTable.slug, slug.toLowerCase().trim())).limit(1);
      if (!rows || rows.length === 0) return null;
      return this.mapToDomain(rows[0]);
    } catch {
      return null;
    }
  }

  public async save(course: Course): Promise<void> {
    await this.db.insert(coursesTable).values({
      id: course.id,
      title: course.title,
      slug: course.slug,
      description: course.description,
      thumbnailUrl: course.thumbnailUrl,
      isPublished: course.isPublished,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
    });
  }

  public async update(course: Course): Promise<void> {
    await this.db
      .update(coursesTable)
      .set({
        title: course.title,
        slug: course.slug,
        description: course.description,
        thumbnailUrl: course.thumbnailUrl,
        isPublished: course.isPublished,
        updatedAt: course.updatedAt,
      })
      .where(eq(coursesTable.id, course.id));
  }

  public async delete(id: string): Promise<void> {
    await this.db.delete(coursesTable).where(eq(coursesTable.id, id));
  }
}
