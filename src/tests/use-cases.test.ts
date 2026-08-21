import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { RegisterPendingUserUseCase } from '../core/application/use-cases/register-pending-user.use-case';
import { ManualApproveUserUseCase } from '../core/application/use-cases/manual-approve-user.use-case';
import { AuthenticateUserUseCase } from '../core/application/use-cases/authenticate-user.use-case';
import { GetLessonPlaybackDetailsUseCase } from '../core/application/use-cases/get-lesson-playback-details.use-case';
import { UpdateCourseUseCase } from '../core/application/use-cases/update-course.use-case';
import { DeleteCourseUseCase } from '../core/application/use-cases/delete-course.use-case';
import { IUserRepository } from '../core/application/ports/user.repository.port';
import { IPaymentRepository } from '../core/application/ports/payment.repository.port';
import { ICourseRepository } from '../core/application/ports/course.repository.port';
import { IModuleRepository } from '../core/application/ports/module.repository.port';
import { ILessonRepository } from '../core/application/ports/lesson.repository.port';
import { IModuleResourceRepository } from '../core/application/ports/module-resource.repository.port';
import { IUserProgressRepository } from '../core/application/ports/user-progress.repository.port';
import { IAuditLogRepository } from '../core/application/ports/audit-log.repository.port';
import { IAuthService, TokenPayload, AuthTokens } from '../core/application/ports/auth.service.port';
import { IEmailService, SendEmailPayload } from '../core/application/ports/email.service.port';
import { User } from '../core/domain/entities/user.entity';
import { PaymentRecord } from '../core/domain/entities/payment-record.entity';
import { Course } from '../core/domain/entities/course.entity';
import { Module } from '../core/domain/entities/module.entity';
import { Lesson } from '../core/domain/entities/lesson.entity';
import { ModuleResource } from '../core/domain/entities/module-resource.entity';
import { UserProgress } from '../core/domain/entities/user-progress.entity';
import { AuditLog } from '../core/domain/entities/audit-log.entity';
import { UserRole } from '../core/domain/enums/user-role.enum';
import { UserStatus } from '../core/domain/enums/user-status.enum';

class InMemoryUserRepository implements IUserRepository {
  public users: Map<string, User> = new Map();
  async findById(id: string): Promise<User | null> { return this.users.get(id) || null; }
  async findByEmail(email: string): Promise<User | null> {
    for (const u of this.users.values()) if (u.email === email) return u;
    return null;
  }
  async existsByEmail(email: string): Promise<boolean> { return (await this.findByEmail(email)) !== null; }
  async findPendingUsers(): Promise<User[]> {
    return Array.from(this.users.values()).filter((u) => u.status === UserStatus.PENDING_APPROVAL);
  }
  async save(user: User): Promise<void> { this.users.set(user.id, user); }
  async update(user: User): Promise<void> { this.users.set(user.id, user); }
}

class InMemoryPaymentRepository implements IPaymentRepository {
  public payments: Map<string, PaymentRecord> = new Map();
  async findById(id: string): Promise<PaymentRecord | null> { return this.payments.get(id) || null; }
  async findByUserId(userId: string): Promise<PaymentRecord[]> {
    return Array.from(this.payments.values()).filter((p) => p.userId === userId);
  }
  async findPendingPayments(): Promise<PaymentRecord[]> {
    return Array.from(this.payments.values());
  }
  async save(payment: PaymentRecord): Promise<void> { this.payments.set(payment.id, payment); }
  async update(payment: PaymentRecord): Promise<void> { this.payments.set(payment.id, payment); }
}

class InMemoryCourseRepository implements ICourseRepository {
  public courses: Map<string, Course> = new Map();
  async findAll(onlyPublished = true): Promise<Course[]> { return Array.from(this.courses.values()); }
  async findById(id: string): Promise<Course | null> { return this.courses.get(id) || null; }
  async findBySlug(slug: string): Promise<Course | null> {
    for (const c of this.courses.values()) if (c.slug === slug) return c;
    return null;
  }
  async save(course: Course): Promise<void> { this.courses.set(course.id, course); }
  async update(course: Course): Promise<void> { this.courses.set(course.id, course); }
  async delete(id: string): Promise<void> { this.courses.delete(id); }
}

class InMemoryModuleRepository implements IModuleRepository {
  public modules: Map<string, Module> = new Map();
  async findByCourseId(courseId: string): Promise<Module[]> {
    return Array.from(this.modules.values()).filter((m) => m.courseId === courseId);
  }
  async findById(id: string): Promise<Module | null> { return this.modules.get(id) || null; }
  async save(module: Module): Promise<void> { this.modules.set(module.id, module); }
  async update(module: Module): Promise<void> { this.modules.set(module.id, module); }
  async delete(id: string): Promise<void> { this.modules.delete(id); }
}

class InMemoryLessonRepository implements ILessonRepository {
  public lessons: Map<string, Lesson> = new Map();
  async findByModuleId(moduleId: string): Promise<Lesson[]> {
    return Array.from(this.lessons.values()).filter((l) => l.moduleId === moduleId);
  }
  async findById(id: string): Promise<Lesson | null> { return this.lessons.get(id) || null; }
  async findBySlug(moduleId: string, slug: string): Promise<Lesson | null> {
    for (const l of this.lessons.values()) if (l.moduleId === moduleId && l.slug === slug) return l;
    return null;
  }
  async save(lesson: Lesson): Promise<void> { this.lessons.set(lesson.id, lesson); }
  async update(lesson: Lesson): Promise<void> { this.lessons.set(lesson.id, lesson); }
  async delete(id: string): Promise<void> { this.lessons.delete(id); }
}

class InMemoryModuleResourceRepository implements IModuleResourceRepository {
  public resources: Map<string, ModuleResource> = new Map();
  async findByModuleId(moduleId: string): Promise<ModuleResource[]> {
    return Array.from(this.resources.values()).filter((r) => r.moduleId === moduleId);
  }
  async findById(id: string): Promise<ModuleResource | null> { return this.resources.get(id) || null; }
  async save(resource: ModuleResource): Promise<void> { this.resources.set(resource.id, resource); }
  async delete(id: string): Promise<void> { this.resources.delete(id); }
}

class InMemoryUserProgressRepository implements IUserProgressRepository {
  public progress: Map<string, UserProgress> = new Map();
  async findByUserAndLesson(userId: string, lessonId: string): Promise<UserProgress | null> {
    return this.progress.get(`${userId}:${lessonId}`) || null;
  }
  async findAllByUser(userId: string): Promise<UserProgress[]> {
    return Array.from(this.progress.values()).filter((p) => p.userId === userId);
  }
  async save(p: UserProgress): Promise<void> { this.progress.set(`${p.userId}:${p.lessonId}`, p); }
  async update(p: UserProgress): Promise<void> { this.progress.set(`${p.userId}:${p.lessonId}`, p); }
}

class InMemoryAuditLogRepository implements IAuditLogRepository {
  public logs: AuditLog[] = [];
  async save(log: AuditLog): Promise<void> { this.logs.push(log); }
  async findByTargetId(targetId: string): Promise<AuditLog[]> { return this.logs.filter((l) => l.targetId === targetId); }
  async findByActorId(actorId: string): Promise<AuditLog[]> { return this.logs.filter((l) => l.actorId === actorId); }
}

class MockAuthService implements IAuthService {
  async hashPassword(password: string): Promise<string> { return `hashed_${password}`; }
  async comparePasswords(plain: string, hashed: string): Promise<boolean> { return `hashed_${plain}` === hashed; }
  async generateTokenPair(payload: TokenPayload): Promise<AuthTokens> {
    return { accessToken: `access_${payload.userId}`, refreshToken: `refresh_${payload.userId}`, expiresIn: 900 };
  }
  async verifyAccessToken(): Promise<TokenPayload | null> { return null; }
  async verifyRefreshToken(): Promise<TokenPayload | null> { return null; }
}

class SpyEmailService implements IEmailService {
  public pendingEmails: SendEmailPayload[] = [];
  public activatedEmails: SendEmailPayload[] = [];
  async sendPendingApprovalNotification(p: SendEmailPayload): Promise<void> { this.pendingEmails.push(p); }
  async sendAccountActivatedNotification(p: SendEmailPayload): Promise<void> { this.activatedEmails.push(p); }
}

describe('🧪 E-Learning Platform - Core Hexagonal Use Cases', () => {
  let userRepo: InMemoryUserRepository;
  let paymentRepo: InMemoryPaymentRepository;
  let courseRepo: InMemoryCourseRepository;
  let moduleRepo: InMemoryModuleRepository;
  let lessonRepo: InMemoryLessonRepository;
  let resourceRepo: InMemoryModuleResourceRepository;
  let progressRepo: InMemoryUserProgressRepository;
  let auditRepo: InMemoryAuditLogRepository;
  let authService: MockAuthService;
  let emailService: SpyEmailService;

  let registerUseCase: RegisterPendingUserUseCase;
  let approveUseCase: ManualApproveUserUseCase;
  let playbackUseCase: GetLessonPlaybackDetailsUseCase;
  let updateCourseUseCase: UpdateCourseUseCase;
  let deleteCourseUseCase: DeleteCourseUseCase;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    paymentRepo = new InMemoryPaymentRepository();
    courseRepo = new InMemoryCourseRepository();
    moduleRepo = new InMemoryModuleRepository();
    lessonRepo = new InMemoryLessonRepository();
    resourceRepo = new InMemoryModuleResourceRepository();
    progressRepo = new InMemoryUserProgressRepository();
    auditRepo = new InMemoryAuditLogRepository();
    authService = new MockAuthService();
    emailService = new SpyEmailService();

    registerUseCase = new RegisterPendingUserUseCase(userRepo, paymentRepo, authService, emailService);
    approveUseCase = new ManualApproveUserUseCase(userRepo, paymentRepo, emailService);
    playbackUseCase = new GetLessonPlaybackDetailsUseCase(courseRepo, moduleRepo, lessonRepo, userRepo, progressRepo, resourceRepo);
    updateCourseUseCase = new UpdateCourseUseCase(courseRepo, moduleRepo, lessonRepo, resourceRepo, userRepo);
    deleteCourseUseCase = new DeleteCourseUseCase(courseRepo, userRepo);
  });

  it('1. Registro de usuario con comprobante de pago PENDING y datos de contacto', async () => {
    const result = await registerUseCase.execute({
      email: 'estudiante@example.com',
      fullName: 'Estudiante Prueba',
      documentType: 'CC',
      documentNumber: '1098765432',
      phone: '+573001234567',
      address: 'Calle 100 # 15-20',
      password: 'Password123!',
      referenceNumber: 'TRANSF-987654',
      amount: 49.99,
    });

    assert.equal(result.user.status, UserStatus.PENDING_APPROVAL);
    assert.equal(result.payment.referenceNumber, 'TRANSF-987654');
    assert.equal(emailService.pendingEmails.length, 1);

    const savedUser = await userRepo.findById(result.user.id);
    assert.equal(savedUser?.documentType, 'CC');
    assert.equal(savedUser?.documentNumber, '1098765432');
    assert.equal(savedUser?.phone, '+573001234567');
    assert.equal(savedUser?.address, 'Calle 100 # 15-20');
  });

  it('2. Aprobación manual por ADMIN activa usuario y pago', async () => {
    const admin = new User({
      id: 'admin-1',
      email: 'admin@example.com',
      fullName: 'Admin',
      passwordHash: 'hash',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await userRepo.save(admin);

    const reg = await registerUseCase.execute({
      email: 'juan@example.com',
      fullName: 'Juan',
      password: 'Pw1',
      referenceNumber: 'REF-1',
      amount: 49.99,
    });

    const approval = await approveUseCase.execute({
      adminUserId: admin.id,
      targetUserId: reg.user.id,
    });

    assert.equal(approval.newStatus, UserStatus.ACTIVE);
    assert.equal(emailService.activatedEmails.length, 1);
  });

  it('3. Edición de curso y sincronización de lecciones por ADMIN', async () => {
    const admin = new User({
      id: 'admin-1',
      email: 'admin@example.com',
      fullName: 'Admin',
      passwordHash: 'hash',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await userRepo.save(admin);

    const course = Course.create({
      title: 'Curso Original',
      slug: 'curso-original',
      description: 'Desc',
      thumbnailUrl: 'https://img.com/1.png',
      isPublished: false,
    }, 'c-1');
    await courseRepo.save(course);

    const updated = await updateCourseUseCase.execute({
      adminUserId: admin.id,
      courseId: 'c-1',
      title: 'Curso Editado y Actualizado',
      slug: 'curso-editado',
      description: 'Nueva descripción profesional',
      thumbnailUrl: 'https://img.com/updated.png',
      isPublished: true,
      modules: [
        {
          title: 'Módulo 1 Renovado',
          order: 1,
          lessons: [
            {
              title: 'Nueva Clase 1',
              slug: 'nueva-clase-1',
              videoUrl: 'https://video.com/1',
              order: 1,
              isFreePreview: true,
            }
          ],
          resources: [
            {
              title: 'Guía Actualizada.pdf',
              fileUrl: 'https://pdf.com/guia.pdf',
              fileType: 'pdf',
            }
          ]
        }
      ]
    });

    assert.equal(updated.title, 'Curso Editado y Actualizado');
    assert.equal(updated.isPublished, true);
    const savedCourse = await courseRepo.findById('c-1');
    assert.equal(savedCourse?.slug, 'curso-editado');
  });

  it('4. Eliminación de curso por ADMIN', async () => {
    const admin = new User({
      id: 'admin-1',
      email: 'admin@example.com',
      fullName: 'Admin',
      passwordHash: 'hash',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await userRepo.save(admin);

    const course = Course.create({
      title: 'Curso Para Borrar',
      slug: 'curso-para-borrar',
      description: 'Desc',
      thumbnailUrl: 'https://img.com/1.png',
      isPublished: false,
    }, 'c-to-delete');
    await courseRepo.save(course);

    await deleteCourseUseCase.execute(admin.id, 'c-to-delete');
    const lookup = await courseRepo.findById('c-to-delete');
    assert.equal(lookup, null);
  });
});
