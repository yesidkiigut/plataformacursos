import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  boolean,
  numeric,
  integer,
  jsonb,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { UserRole } from '../../core/domain/enums/user-role.enum';
import { UserStatus } from '../../core/domain/enums/user-status.enum';
import { PaymentStatus } from '../../core/domain/enums/payment-status.enum';

// 1. Users Table (with identification and contact information)
export const usersTable = pgTable(
  'users',
  {
    id: uuid('id').primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    fullName: varchar('full_name', { length: 255 }).notNull(),
    documentType: varchar('document_type', { length: 30 }),
    documentNumber: varchar('document_number', { length: 50 }),
    phone: varchar('phone', { length: 30 }),
    address: varchar('address', { length: 255 }),
    role: varchar('role', { length: 20 }).$type<UserRole>().notNull().default(UserRole.USER),
    status: varchar('status', { length: 30 }).$type<UserStatus>().notNull().default(UserStatus.PENDING_APPROVAL),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_users_email').on(table.email),
    index('idx_users_status').on(table.status),
    index('idx_users_role').on(table.role),
    index('idx_users_doc').on(table.documentNumber),
  ]
);

// 2. Audit Logs Table
export const auditLogsTable = pgTable(
  'audit_logs',
  {
    id: uuid('id').primaryKey(),
    actorId: uuid('actor_id').references(() => usersTable.id, { onDelete: 'set null' }),
    action: varchar('action', { length: 100 }).notNull(),
    targetId: uuid('target_id'),
    metadata: jsonb('metadata').notNull().default({}),
    ipAddress: varchar('ip_address', { length: 45 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_audit_logs_actor').on(table.actorId),
    index('idx_audit_logs_target').on(table.targetId),
    index('idx_audit_logs_action').on(table.action),
  ]
);

// 3. Payment Records Table
export const paymentRecordsTable = pgTable(
  'payment_records',
  {
    id: uuid('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    referenceNumber: varchar('reference_number', { length: 100 }).notNull(),
    amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
    status: varchar('status', { length: 30 }).$type<PaymentStatus>().notNull().default(PaymentStatus.PENDING),
    receiptUrl: text('receipt_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_payment_user').on(table.userId),
    index('idx_payment_status').on(table.status),
    index('idx_payment_ref').on(table.referenceNumber),
  ]
);

// 4. Courses Table
export const coursesTable = pgTable(
  'courses',
  {
    id: uuid('id').primaryKey(),
    title: varchar('title', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    description: text('description').notNull(),
    thumbnailUrl: text('thumbnail_url').notNull(),
    isPublished: boolean('is_published').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('idx_courses_slug_unique').on(table.slug),
    index('idx_courses_published').on(table.isPublished),
  ]
);

// 5. Modules Table
export const modulesTable = pgTable(
  'modules',
  {
    id: uuid('id').primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => coursesTable.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    order: integer('order').notNull().default(1),
  },
  (table) => [
    index('idx_modules_course').on(table.courseId),
    index('idx_modules_course_order').on(table.courseId, table.order),
  ]
);

// 6. Lessons Table
export const lessonsTable = pgTable(
  'lessons',
  {
    id: uuid('id').primaryKey(),
    moduleId: uuid('module_id')
      .notNull()
      .references(() => modulesTable.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull(),
    videoUrl: text('video_url').notNull(),
    durationSeconds: integer('duration_seconds').notNull().default(0),
    order: integer('order').notNull().default(1),
    isFreePreview: boolean('is_free_preview').notNull().default(false),
  },
  (table) => [
    index('idx_lessons_module').on(table.moduleId),
    index('idx_lessons_slug').on(table.slug),
    index('idx_lessons_module_order').on(table.moduleId, table.order),
  ]
);

// 7. Module Resources Table (PDF, Word Docs, Guides, Code)
export const moduleResourcesTable = pgTable(
  'module_resources',
  {
    id: uuid('id').primaryKey(),
    moduleId: uuid('module_id')
      .notNull()
      .references(() => modulesTable.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    fileUrl: text('file_url').notNull(),
    fileType: varchar('file_type', { length: 30 }).notNull().default('pdf'),
    fileSizeBytes: integer('file_size_bytes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_resources_module').on(table.moduleId),
    index('idx_resources_type').on(table.fileType),
  ]
);

// 8. Platform Settings Table (White-labeling: Name, Tagline, Colors, Logo, Icon, Banner)
export const platformSettingsTable = pgTable(
  'platform_settings',
  {
    id: varchar('id', { length: 50 }).primaryKey().default('default'),
    platformName: varchar('platform_name', { length: 100 }).notNull().default('DevAcademy'),
    tagline: varchar('tagline', { length: 255 }).notNull().default('Plataforma de Desarrollo y Arquitectura de Software'),
    logoUrl: text('logo_url').notNull().default('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80'),
    faviconUrl: text('favicon_url').notNull().default('/favicon.svg'),
    bannerUrl: text('banner_url').notNull().default('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80'),
    primaryColor: varchar('primary_color', { length: 30 }).notNull().default('#3b82f6'),
    secondaryColor: varchar('secondary_color', { length: 30 }).notNull().default('#10b981'),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  }
);

// 9. User Progress Table
export const userProgressTable = pgTable(
  'user_progress',
  {
    id: uuid('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lessonsTable.id, { onDelete: 'cascade' }),
    completed: boolean('completed').notNull().default(false),
    lastWatchedSeconds: integer('last_watched_seconds').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('idx_user_lesson_unique').on(table.userId, table.lessonId),
    index('idx_progress_user').on(table.userId),
    index('idx_progress_lesson').on(table.lessonId),
  ]
);

export type UserDbRow = typeof usersTable.$inferSelect;
export type AuditLogDbRow = typeof auditLogsTable.$inferSelect;
export type PaymentRecordDbRow = typeof paymentRecordsTable.$inferSelect;
export type CourseDbRow = typeof coursesTable.$inferSelect;
export type ModuleDbRow = typeof modulesTable.$inferSelect;
export type LessonDbRow = typeof lessonsTable.$inferSelect;
export type ModuleResourceDbRow = typeof moduleResourcesTable.$inferSelect;
export type PlatformSettingsDbRow = typeof platformSettingsTable.$inferSelect;
export type UserProgressDbRow = typeof userProgressTable.$inferSelect;
