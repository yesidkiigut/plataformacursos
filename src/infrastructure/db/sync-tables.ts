import { sql } from 'drizzle-orm';
import { db } from './client';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

export async function syncTables() {
  console.log('🔄 Sincronizando todas las tablas del modelo E-Learning en PostgreSQL...');

  // 1. Users Table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "users" (
      "id" uuid PRIMARY KEY,
      "email" varchar(255) NOT NULL UNIQUE,
      "password_hash" varchar(255) NOT NULL,
      "full_name" varchar(255) NOT NULL,
      "document_type" varchar(30),
      "document_number" varchar(50),
      "phone" varchar(30),
      "address" varchar(255),
      "role" varchar(20) DEFAULT 'USER' NOT NULL,
      "status" varchar(30) DEFAULT 'PENDING_APPROVAL' NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL
    );
  `);

  // Migración idempotente para agregar columnas a tablas de usuarios ya existentes
  await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "document_type" varchar(30);`);
  await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "document_number" varchar(50);`);
  await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "phone" varchar(30);`);
  await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "address" varchar(255);`);

  // 2. Audit Logs Table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "audit_logs" (
      "id" uuid PRIMARY KEY,
      "actor_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
      "action" varchar(100) NOT NULL,
      "target_id" uuid,
      "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
      "ip_address" varchar(45),
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    );
  `);

  // 3. Payment Records Table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "payment_records" (
      "id" uuid PRIMARY KEY,
      "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "reference_number" varchar(100) NOT NULL,
      "amount" numeric(10, 2) NOT NULL,
      "status" varchar(30) DEFAULT 'PENDING' NOT NULL,
      "receipt_url" text,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    );
  `);

  // 4. Courses Table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "courses" (
      "id" uuid PRIMARY KEY,
      "title" varchar(255) NOT NULL,
      "slug" varchar(255) NOT NULL UNIQUE,
      "description" text NOT NULL,
      "thumbnail_url" text NOT NULL,
      "is_published" boolean DEFAULT false NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL
    );
  `);

  // 5. Modules Table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "modules" (
      "id" uuid PRIMARY KEY,
      "course_id" uuid NOT NULL REFERENCES "courses"("id") ON DELETE CASCADE,
      "title" varchar(255) NOT NULL,
      "order" integer DEFAULT 1 NOT NULL
    );
  `);

  // 6. Lessons Table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "lessons" (
      "id" uuid PRIMARY KEY,
      "module_id" uuid NOT NULL REFERENCES "modules"("id") ON DELETE CASCADE,
      "title" varchar(255) NOT NULL,
      "slug" varchar(255) NOT NULL,
      "video_url" text NOT NULL,
      "duration_seconds" integer DEFAULT 0 NOT NULL,
      "order" integer DEFAULT 1 NOT NULL,
      "is_free_preview" boolean DEFAULT false NOT NULL
    );
  `);

  // 7. Module Resources Table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "module_resources" (
      "id" uuid PRIMARY KEY,
      "module_id" uuid NOT NULL REFERENCES "modules"("id") ON DELETE CASCADE,
      "title" varchar(255) NOT NULL,
      "file_url" text NOT NULL,
      "file_type" varchar(30) DEFAULT 'pdf' NOT NULL,
      "file_size_bytes" integer,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    );
  `);

  // 8. Platform Settings Table (White-labeling)
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "platform_settings" (
      "id" varchar(50) PRIMARY KEY DEFAULT 'default',
      "platform_name" varchar(100) DEFAULT 'DevAcademy' NOT NULL,
      "tagline" varchar(255) DEFAULT 'Plataforma de Desarrollo y Arquitectura de Software' NOT NULL,
      "logo_url" text DEFAULT 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80' NOT NULL,
      "favicon_url" text DEFAULT '/favicon.svg' NOT NULL,
      "banner_url" text DEFAULT 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80' NOT NULL,
      "primary_color" varchar(30) DEFAULT '#3b82f6' NOT NULL,
      "secondary_color" varchar(30) DEFAULT '#10b981' NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL
    );
  `);

  // Insert default settings row if not exists
  await db.execute(sql`
    INSERT INTO "platform_settings" ("id", "platform_name", "tagline", "primary_color", "secondary_color")
    VALUES ('default', 'DevAcademy', 'Plataforma de Desarrollo y Arquitectura de Software', '#3b82f6', '#10b981')
    ON CONFLICT ("id") DO NOTHING;
  `);

  // 9. User Progress Table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "user_progress" (
      "id" uuid PRIMARY KEY,
      "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "lesson_id" uuid NOT NULL REFERENCES "lessons"("id") ON DELETE CASCADE,
      "completed" boolean DEFAULT false NOT NULL,
      "last_watched_seconds" integer DEFAULT 0 NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
      CONSTRAINT "idx_user_lesson_unique" UNIQUE ("user_id", "lesson_id")
    );
  `);

  // 10. Default Admin Creation (Auto-Seed on Fresh DB)
  const defaultAdminPass = await bcrypt.hash('Admin@Secure2026!', 12);
  await db.execute(sql`
    INSERT INTO "users" ("id", "email", "password_hash", "full_name", "role", "status")
    VALUES (${randomUUID()}, 'admin@app.example.com', ${defaultAdminPass}, 'Director Académico', 'ADMIN', 'ACTIVE')
    ON CONFLICT ("email") DO NOTHING;
  `);

  // Índices
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_users_email" ON "users" ("email");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_users_status" ON "users" ("status");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_courses_slug" ON "courses" ("slug");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_courses_published" ON "courses" ("is_published");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_modules_course" ON "modules" ("course_id");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_lessons_module" ON "lessons" ("module_id");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_lessons_slug" ON "lessons" ("slug");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_resources_module" ON "module_resources" ("module_id");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_progress_user" ON "user_progress" ("user_id");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_progress_lesson" ON "user_progress" ("lesson_id");`);

  console.log('✅ Todas las tablas, columnas e índices fueron sincronizados con éxito.');
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('sync-tables.ts')) {
  syncTables()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Error al sincronizar tablas:', err);
      process.exit(1);
    });
}
