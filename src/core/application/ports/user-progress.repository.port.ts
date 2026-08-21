import { UserProgress } from '../../domain/entities/user-progress.entity';

export interface IUserProgressRepository {
  findByUserAndLesson(userId: string, lessonId: string): Promise<UserProgress | null>;
  findAllByUser(userId: string): Promise<UserProgress[]>;
  save(progress: UserProgress): Promise<void>;
  update(progress: UserProgress): Promise<void>;
}
