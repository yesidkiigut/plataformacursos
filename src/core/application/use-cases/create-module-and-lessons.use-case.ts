import { randomUUID } from 'crypto';
import { Module } from '../../domain/entities/module.entity';
import { Lesson } from '../../domain/entities/lesson.entity';
import { ModuleResource } from '../../domain/entities/module-resource.entity';
import { UnauthorizedError, InvalidOperationError } from '../../domain/errors/domain-errors';
import { ICourseRepository } from '../ports/course.repository.port';
import { IModuleRepository } from '../ports/module.repository.port';
import { ILessonRepository } from '../ports/lesson.repository.port';
import { IModuleResourceRepository } from '../ports/module-resource.repository.port';
import { IUserRepository } from '../ports/user.repository.port';
import { CreateModuleAndLessonsInput, CreateModuleAndLessonsOutput } from '../dtos/elearning.dto';

export class CreateModuleAndLessonsUseCase {
  constructor(
    private readonly courseRepository: ICourseRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly userRepository: IUserRepository,
    private readonly resourceRepository?: IModuleResourceRepository
  ) {}

  public async execute(input: CreateModuleAndLessonsInput): Promise<CreateModuleAndLessonsOutput> {
    // 1. Validar permisos de Administrador
    const admin = await this.userRepository.findById(input.adminUserId);
    if (!admin || !admin.isAdmin()) {
      throw new UnauthorizedError('Solo los administradores pueden crear módulos y lecciones.');
    }

    // 2. Validar existencia del curso
    const course = await this.courseRepository.findById(input.courseId);
    if (!course) {
      throw new InvalidOperationError(`El curso con ID '${input.courseId}' no existe.`);
    }

    // 3. Crear Módulo
    const moduleId = randomUUID();
    const module = Module.create(
      {
        courseId: course.id,
        title: input.moduleTitle,
        order: input.moduleOrder,
      },
      moduleId
    );
    await this.moduleRepository.save(module);

    // 4. Crear Lecciones asociadas
    const createdLessons = [];
    for (const l of input.lessons) {
      const lessonId = randomUUID();
      const lesson = Lesson.create(
        {
          moduleId: module.id,
          title: l.title,
          slug: l.slug,
          videoUrl: l.videoUrl,
          durationSeconds: l.durationSeconds,
          order: l.order,
          isFreePreview: l.isFreePreview ?? false,
        },
        lessonId
      );
      await this.lessonRepository.save(lesson);
      createdLessons.push({
        id: lesson.id,
        title: lesson.title,
        slug: lesson.slug,
        order: lesson.order,
        isFreePreview: lesson.isFreePreview,
      });
    }

    // 5. Crear Recursos Descargables asociados al módulo (PDF, Word, etc.)
    const createdResources = [];
    if (this.resourceRepository && input.resources && input.resources.length > 0) {
      for (const r of input.resources) {
        const resId = randomUUID();
        const resource = ModuleResource.create(
          {
            moduleId: module.id,
            title: r.title,
            fileUrl: r.fileUrl,
            fileType: r.fileType,
            fileSizeBytes: r.fileSizeBytes,
          },
          resId
        );
        await this.resourceRepository.save(resource);
        createdResources.push({
          id: resource.id,
          title: resource.title,
          fileUrl: resource.fileUrl,
          fileType: resource.fileType,
        });
      }
    }

    return {
      moduleId: module.id,
      moduleTitle: module.title,
      moduleOrder: module.order,
      lessonsCount: createdLessons.length,
      resourcesCount: createdResources.length,
      lessons: createdLessons,
      resources: createdResources,
    };
  }
}
