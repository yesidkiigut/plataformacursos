import { randomUUID } from 'crypto';
import { Course } from '../../domain/entities/course.entity';
import { UnauthorizedError, InvalidOperationError } from '../../domain/errors/domain-errors';
import { ICourseRepository } from '../ports/course.repository.port';
import { IUserRepository } from '../ports/user.repository.port';
import { CreateCourseInput, CreateCourseOutput } from '../dtos/elearning.dto';

export class CreateCourseUseCase {
  constructor(
    private readonly courseRepository: ICourseRepository,
    private readonly userRepository: IUserRepository
  ) {}

  public async execute(input: CreateCourseInput): Promise<CreateCourseOutput> {
    // 1. Validar permisos de Administrador
    const admin = await this.userRepository.findById(input.adminUserId);
    if (!admin || !admin.isAdmin()) {
      throw new UnauthorizedError('Solo los administradores pueden crear cursos.');
    }

    // 2. Validar que el slug sea único
    const normalizedSlug = input.slug.toLowerCase().trim();
    const existing = await this.courseRepository.findBySlug(normalizedSlug);
    if (existing) {
      throw new InvalidOperationError(`Ya existe un curso registrado con el slug '${normalizedSlug}'.`);
    }

    // 3. Crear y guardar entidad Course
    const courseId = randomUUID();
    const course = Course.create(
      {
        title: input.title,
        slug: normalizedSlug,
        description: input.description,
        thumbnailUrl: input.thumbnailUrl,
        isPublished: input.isPublished ?? false,
      },
      courseId
    );

    await this.courseRepository.save(course);

    return {
      id: course.id,
      title: course.title,
      slug: course.slug,
      description: course.description,
      thumbnailUrl: course.thumbnailUrl,
      isPublished: course.isPublished,
      createdAt: course.createdAt,
    };
  }
}
