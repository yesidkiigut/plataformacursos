import { ICourseRepository } from '../ports/course.repository.port';
import { IModuleRepository } from '../ports/module.repository.port';
import { ILessonRepository } from '../ports/lesson.repository.port';
import { IModuleResourceRepository } from '../ports/module-resource.repository.port';
import { InvalidOperationError } from '../../domain/errors/domain-errors';

export class GetCourseFullDetailsUseCase {
  constructor(
    private readonly courseRepository: ICourseRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly resourceRepository: IModuleResourceRepository
  ) {}

  public async execute(courseIdOrSlug: string) {
    let course = await this.courseRepository.findById(courseIdOrSlug);
    if (!course) {
      course = await this.courseRepository.findBySlug(courseIdOrSlug);
    }

    if (!course) {
      throw new InvalidOperationError(`Curso no encontrado: ${courseIdOrSlug}`);
    }

    const modules = await this.moduleRepository.findByCourseId(course.id);
    const curriculum = await Promise.all(
      modules.map(async (mod) => {
        const lessons = await this.lessonRepository.findByModuleId(mod.id);
        const resources = await this.resourceRepository.findByModuleId(mod.id);

        return {
          id: mod.id,
          title: mod.title,
          order: mod.order,
          lessons: lessons.map((l) => ({
            id: l.id,
            title: l.title,
            slug: l.slug,
            videoUrl: l.videoUrl,
            durationSeconds: l.durationSeconds,
            order: l.order,
            isFreePreview: l.isFreePreview,
          })),
          resources: resources.map((r) => ({
            id: r.id,
            title: r.title,
            fileUrl: r.fileUrl,
            fileType: r.fileType,
            fileSizeBytes: r.fileSizeBytes,
          })),
        };
      })
    );

    return {
      course: course.toJSON(),
      modules: curriculum,
    };
  }
}
