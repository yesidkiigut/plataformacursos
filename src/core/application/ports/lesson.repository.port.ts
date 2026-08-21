import { Lesson } from '../../domain/entities/lesson.entity';

export interface ILessonRepository {
  findByModuleId(moduleId: string): Promise<Lesson[]>;
  findById(id: string): Promise<Lesson | null>;
  findBySlug(moduleId: string, slug: string): Promise<Lesson | null>;
  save(lesson: Lesson): Promise<void>;
  update(lesson: Lesson): Promise<void>;
  delete(id: string): Promise<void>;
}
