import { db } from './db/client';
import { DrizzleUserRepository } from './adapters/persistence/drizzle-user.repository';
import { DrizzlePaymentRepository } from './adapters/persistence/drizzle-payment.repository';
import { DrizzleCourseRepository } from './adapters/persistence/drizzle-course.repository';
import { DrizzleModuleRepository } from './adapters/persistence/drizzle-module.repository';
import { DrizzleLessonRepository } from './adapters/persistence/drizzle-lesson.repository';
import { DrizzleModuleResourceRepository } from './adapters/persistence/drizzle-module-resource.repository';
import { DrizzlePlatformSettingsRepository } from './adapters/persistence/drizzle-platform-settings.repository';
import { DrizzleUserProgressRepository } from './adapters/persistence/drizzle-user-progress.repository';
import { JwtAuthService } from './adapters/security/jwt-auth.service';
import { ResendEmailAdapter } from './email/resend-email.adapter';
import { MockEmailService } from './email/mock-email.adapter';

// Use Cases
import { RegisterPendingUserUseCase } from '../core/application/use-cases/register-pending-user.use-case';
import { AuthenticateUserUseCase } from '../core/application/use-cases/authenticate-user.use-case';
import { ManualApproveUserUseCase } from '../core/application/use-cases/manual-approve-user.use-case';
import { GetPendingUsersAndPaymentsUseCase } from '../core/application/use-cases/get-pending-users-and-payments.use-case';
import { CreateCourseUseCase } from '../core/application/use-cases/create-course.use-case';
import { UpdateCourseUseCase } from '../core/application/use-cases/update-course.use-case';
import { DeleteCourseUseCase } from '../core/application/use-cases/delete-course.use-case';
import { GetCourseFullDetailsUseCase } from '../core/application/use-cases/get-course-full-details.use-case';
import { CreateModuleAndLessonsUseCase } from '../core/application/use-cases/create-module-and-lessons.use-case';
import { GetLessonPlaybackDetailsUseCase } from '../core/application/use-cases/get-lesson-playback-details.use-case';
import { GetPlatformSettingsUseCase } from '../core/application/use-cases/get-platform-settings.use-case';
import { UpdatePlatformSettingsUseCase } from '../core/application/use-cases/update-platform-settings.use-case';
import { DrizzleAuditLogRepository } from './db/repositories/drizzle-audit-log.repository';

class DependencyContainer {
  // Repositories
  public readonly userRepository = new DrizzleUserRepository(db);
  public readonly paymentRepository = new DrizzlePaymentRepository(db);
  public readonly courseRepository = new DrizzleCourseRepository(db);
  public readonly moduleRepository = new DrizzleModuleRepository(db);
  public readonly lessonRepository = new DrizzleLessonRepository(db);
  public readonly moduleResourceRepository = new DrizzleModuleResourceRepository(db);
  public readonly platformSettingsRepository = new DrizzlePlatformSettingsRepository(db);
  public readonly progressRepository = new DrizzleUserProgressRepository(db);
  public readonly auditLogRepository = new DrizzleAuditLogRepository(db);

  // Security & Communication Services
  public readonly authService = new JwtAuthService();
  public readonly emailService =
    process.env.EMAIL_PROVIDER === 'resend' && process.env.RESEND_API_KEY
      ? new ResendEmailAdapter()
      : new MockEmailService();

  // Use Cases
  public readonly registerPendingUserUseCase = new RegisterPendingUserUseCase(
    this.userRepository,
    this.paymentRepository,
    this.authService,
    this.emailService
  );

  public readonly authenticateUserUseCase = new AuthenticateUserUseCase(
    this.userRepository,
    this.auditLogRepository,
    this.authService
  );

  public readonly manualApproveUserUseCase = new ManualApproveUserUseCase(
    this.userRepository,
    this.paymentRepository,
    this.emailService
  );

  public readonly getPendingUsersAndPaymentsUseCase = new GetPendingUsersAndPaymentsUseCase(
    this.userRepository,
    this.paymentRepository
  );

  public readonly createCourseUseCase = new CreateCourseUseCase(
    this.courseRepository,
    this.userRepository
  );

  public readonly updateCourseUseCase = new UpdateCourseUseCase(
    this.courseRepository,
    this.moduleRepository,
    this.lessonRepository,
    this.moduleResourceRepository,
    this.userRepository
  );

  public readonly deleteCourseUseCase = new DeleteCourseUseCase(
    this.courseRepository,
    this.userRepository
  );

  public readonly getCourseFullDetailsUseCase = new GetCourseFullDetailsUseCase(
    this.courseRepository,
    this.moduleRepository,
    this.lessonRepository,
    this.moduleResourceRepository
  );

  public readonly createModuleAndLessonsUseCase = new CreateModuleAndLessonsUseCase(
    this.courseRepository,
    this.moduleRepository,
    this.lessonRepository,
    this.userRepository,
    this.moduleResourceRepository
  );

  public readonly getLessonPlaybackDetailsUseCase = new GetLessonPlaybackDetailsUseCase(
    this.courseRepository,
    this.moduleRepository,
    this.lessonRepository,
    this.userRepository,
    this.progressRepository,
    this.moduleResourceRepository
  );

  public readonly getPlatformSettingsUseCase = new GetPlatformSettingsUseCase(
    this.platformSettingsRepository
  );

  public readonly updatePlatformSettingsUseCase = new UpdatePlatformSettingsUseCase(
    this.platformSettingsRepository,
    this.userRepository
  );
}

export const container = new DependencyContainer();
