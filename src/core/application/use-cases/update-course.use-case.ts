import { randomUUID } from 'crypto';
import { ICourseRepository } from '../ports/course.repository.port';
import { IModuleRepository } from '../ports/module.repository.port';
import { ILessonRepository } from '../ports/lesson.repository.port';
import { IModuleResourceRepository } from '../ports/module-resource.repository.port';
import { IUserRepository } from '../ports/user.repository.port';
import { Module } from '../../domain/entities/module.entity';
import { Lesson } from '../../domain/entities/lesson.entity';
import { ModuleResource } from '../../domain/entities/module-resource.entity';
import { InvalidOperationError, UnauthorizedError } from '../../domain/errors/domain-errors';

export interface UpdateModuleInput {
  id?: string;
  title: string;
  order: number;
  lessons: Array<{
    id?: string;
    title: string;
    slug?: string;
    videoUrl: string;
    durationSeconds?: number;
    order: number;
    isFreePreview?: boolean;
  }>;
  resources?: Array<{
    id?: string;
    title: string;
    fileUrl: string;
    fileType: 'pdf' | 'word' | 'zip' | 'link' | 'code';
    fileSizeBytes?: number;
  }>;
}

export interface UpdateCourseInput {
  adminUserId: string;
  courseId: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  isPublished?: boolean;
  modules?: UpdateModuleInput[];
}

export class UpdateCourseUseCase {
  constructor(
    private readonly courseRepository: ICourseRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly resourceRepository: IModuleResourceRepository,
    private readonly userRepository: IUserRepository
  ) {}

  public async execute(input: UpdateCourseInput) {
    // 1. RBAC Check
    const admin = await this.userRepository.findById(input.adminUserId);
    if (!admin || !admin.isAdmin()) {
      throw new UnauthorizedError('Solo los administradores pueden editar cursos.');
    }

    // 2. Buscar Curso
    const course = await this.courseRepository.findById(input.courseId);
    if (!course) {
      throw new InvalidOperationError(`Curso no encontrado: ${input.courseId}`);
    }

    // 3. Validar Slug Único si cambió
    const normalizedSlug = input.slug.toLowerCase().trim();
    if (normalizedSlug !== course.slug) {
      const existingSlug = await this.courseRepository.findBySlug(normalizedSlug);
      if (existingSlug && existingSlug.id !== course.id) {
        throw new InvalidOperationError(`El slug '${normalizedSlug}' ya está en uso por otro curso.`);
      }
    }

    // 4. Actualizar Datos Principales del Curso
    course.updateDetails({
      title: input.title,
      slug: normalizedSlug,
      description: input.description,
      thumbnailUrl: input.thumbnailUrl,
      isPublished: input.isPublished ?? course.isPublished,
    });
    await this.courseRepository.update(course);

    // 5. Si se pasaron módulos, sincronizar el plan de estudios
    if (input.modules && Array.isArray(input.modules)) {
      // Obtener módulos actuales para limpiar los eliminados
      const currentModules = await this.moduleRepository.findByCourseId(course.id);
      for (const oldMod of currentModules) {
        await this.moduleRepository.delete(oldMod.id);
      }

      // Re-insertar módulos y sus lecciones y recursos
      for (const modInput of input.modules) {
        const modId = randomUUID();
        const moduleEntity = Module.create(
          {
            courseId: course.id,
            title: modInput.title,
            order: modInput.order,
          },
          modId
        );
        await this.moduleRepository.save(moduleEntity);

        // Guardar Lecciones
        if (modInput.lessons && Array.isArray(modInput.lessons)) {
          for (const lInput of modInput.lessons) {
            const lessonSlug = lInput.slug
              ? lInput.slug.toLowerCase().trim()
              : lInput.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

            const lessonEntity = Lesson.create(
              {
                moduleId: modId,
                title: lInput.title,
                slug: lessonSlug,
                videoUrl: lInput.videoUrl,
                durationSeconds: lInput.durationSeconds || 600,
                order: lInput.order,
                isFreePreview: lInput.isFreePreview || false,
              },
              randomUUID()
            );
            await this.lessonRepository.save(lessonEntity);
          }
        }

        // Guardar Recursos Adjuntos (PDF, Word, etc.)
        if (modInput.resources && Array.isArray(modInput.resources)) {
          for (const rInput of modInput.resources) {
            const resEntity = ModuleResource.create(
              {
                moduleId: modId,
                title: rInput.title,
                fileUrl: rInput.fileUrl,
                fileType: rInput.fileType,
                fileSizeBytes: rInput.fileSizeBytes,
              },
              randomUUID()
            );
            await this.resourceRepository.save(resEntity);
          }
        }
      }
    }

    return course;
  }
}
