import { Course } from '../../domain/entities/course.entity';

export interface ICourseRepository {
  findAll(onlyPublished?: boolean): Promise<Course[]>;
  findById(id: string): Promise<Course | null>;
  findBySlug(slug: string): Promise<Course | null>;
  save(course: Course): Promise<void>;
  update(course: Course): Promise<void>;
  delete(id: string): Promise<void>;
}
