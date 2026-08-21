import { eq, and } from 'drizzle-orm';
import { IUserProgressRepository } from '../../../core/application/ports/user-progress.repository.port';
import { UserProgress } from '../../../core/domain/entities/user-progress.entity';
import { userProgressTable, UserProgressDbRow } from '../../db/schema';
import { AppDatabase } from '../../db/client';

export class DrizzleUserProgressRepository implements IUserProgressRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: UserProgressDbRow): UserProgress {
    return new UserProgress({
      id: row.id,
      userId: row.userId,
      lessonId: row.lessonId,
      completed: row.completed,
      lastWatchedSeconds: row.lastWatchedSeconds,
      updatedAt: row.updatedAt,
    });
  }

  public async findByUserAndLesson(userId: string, lessonId: string): Promise<UserProgress | null> {
    const rows = await this.db
      .select()
      .from(userProgressTable)
      .where(and(eq(userProgressTable.userId, userId), eq(userProgressTable.lessonId, lessonId)))
      .limit(1);
    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async findAllByUser(userId: string): Promise<UserProgress[]> {
    const rows = await this.db
      .select()
      .from(userProgressTable)
      .where(eq(userProgressTable.userId, userId));
    return rows.map((r) => this.mapToDomain(r));
  }

  public async save(progress: UserProgress): Promise<void> {
    await this.db.insert(userProgressTable).values({
      id: progress.id,
      userId: progress.userId,
      lessonId: progress.lessonId,
      completed: progress.completed,
      lastWatchedSeconds: progress.lastWatchedSeconds,
      updatedAt: progress.updatedAt,
    });
  }

  public async update(progress: UserProgress): Promise<void> {
    await this.db
      .update(userProgressTable)
      .set({
        completed: progress.completed,
        lastWatchedSeconds: progress.lastWatchedSeconds,
        updatedAt: progress.updatedAt,
      })
      .where(eq(userProgressTable.id, progress.id));
  }
}
