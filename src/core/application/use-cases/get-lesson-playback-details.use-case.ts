import { ICourseRepository } from '../ports/course.repository.port';
import { IModuleRepository } from '../ports/module.repository.port';
import { ILessonRepository } from '../ports/lesson.repository.port';
import { IUserRepository } from '../ports/user.repository.port';
import { IUserProgressRepository } from '../ports/user-progress.repository.port';
import { IModuleResourceRepository } from '../ports/module-resource.repository.port';
import { UserNotFoundError, UserNotActiveError, UnauthorizedError, InvalidOperationError } from '../../domain/errors/domain-errors';
import { GetLessonPlaybackInput, GetLessonPlaybackOutput } from '../dtos/elearning.dto';

export class GetLessonPlaybackDetailsUseCase {
  constructor(
    private readonly courseRepository: ICourseRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly userRepository: IUserRepository,
    private readonly progressRepository: IUserProgressRepository,
    private readonly resourceRepository?: IModuleResourceRepository
  ) {}

  public async execute(input: GetLessonPlaybackInput): Promise<GetLessonPlaybackOutput> {
    // 1. Buscar Curso
    const course = await this.courseRepository.findBySlug(input.courseSlug);
    if (!course) {
      throw new InvalidOperationError(`Curso no encontrado: ${input.courseSlug}`);
    }

    // 2. Buscar Módulos y Lección
    const modules = await this.moduleRepository.findByCourseId(course.id);
    let targetLesson = null;
    let targetModule = null;

    for (const mod of modules) {
      const lesson = await this.lessonRepository.findBySlug(mod.id, input.lessonSlug);
      if (lesson) {
        targetLesson = lesson;
        targetModule = mod;
        break;
      }
    }

    if (!targetLesson || !targetModule) {
      throw new InvalidOperationError(`Lección '${input.lessonSlug}' no encontrada en el curso '${course.title}'.`);
    }

    // 3. Control de Acceso y RBAC:
    if (!targetLesson.isFreePreview) {
      if (!input.userId) {
        throw new UnauthorizedError('Debes iniciar sesión para acceder a esta lección.');
      }

      const user = await this.userRepository.findById(input.userId);
      if (!user) {
        throw new UserNotFoundError(input.userId);
      }

      if (!user.isActive() && !user.isAdmin()) {
        throw new UserNotActiveError(user.status);
      }
    }

    // 4. Consultar progreso de usuario si está autenticado
    let userProgress = null;
    if (input.userId) {
      const progress = await this.progressRepository.findByUserAndLesson(input.userId, targetLesson.id);
      if (progress) {
        userProgress = {
          completed: progress.completed,
          lastWatchedSeconds: progress.lastWatchedSeconds,
        };
      }
    }

    // 5. Consultar Recursos Descargables del Módulo (PDF, Word, etc.)
    let moduleResources: any[] = [];
    if (this.resourceRepository) {
      const resources = await this.resourceRepository.findByModuleId(targetModule.id);
      moduleResources = resources.map((r) => ({
        id: r.id,
        title: r.title,
        fileUrl: r.fileUrl,
        fileType: r.fileType,
      }));
    }

    return {
      id: targetLesson.id,
      title: targetLesson.title,
      slug: targetLesson.slug,
      videoUrl: targetLesson.videoUrl,
      durationSeconds: targetLesson.durationSeconds,
      isFreePreview: targetLesson.isFreePreview,
      course: {
        id: course.id,
        title: course.title,
        slug: course.slug,
      },
      module: {
        id: targetModule.id,
        title: targetModule.title,
      },
      moduleResources,
      userProgress,
    };
  }
}
