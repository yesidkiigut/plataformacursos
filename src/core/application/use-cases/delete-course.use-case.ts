import { ICourseRepository } from '../ports/course.repository.port';
import { IUserRepository } from '../ports/user.repository.port';
import { InvalidOperationError, UnauthorizedError } from '../../domain/errors/domain-errors';

export class DeleteCourseUseCase {
  constructor(
    private readonly courseRepository: ICourseRepository,
    private readonly userRepository: IUserRepository
  ) {}

  public async execute(adminUserId: string, courseId: string): Promise<void> {
    const admin = await this.userRepository.findById(adminUserId);
    if (!admin || !admin.isAdmin()) {
      throw new UnauthorizedError('Solo los administradores pueden eliminar cursos.');
    }

    const course = await this.courseRepository.findById(courseId);
    if (!course) {
      throw new InvalidOperationError(`Curso no encontrado: ${courseId}`);
    }

    await this.courseRepository.delete(courseId);
  }
}
