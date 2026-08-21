import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();

import { db } from './client';
import { usersTable, coursesTable, modulesTable, lessonsTable, moduleResourcesTable } from './schema';
import { UserRole } from '../../core/domain/enums/user-role.enum';
import { UserStatus } from '../../core/domain/enums/user-status.enum';
import { syncTables } from './sync-tables';
import { eq } from 'drizzle-orm';

async function seed() {
  // 1. Asegurar primero que las tablas existan en PostgreSQL
  console.log('📦 Verificando estructura de tablas en PostgreSQL...');
  await syncTables();

  console.log('🌱 Poblando datos iniciales (Cursos, Módulos, Clases y Material PDF/Word)...');

  const adminPasswordHash = await bcrypt.hash('Admin@Secure2026!', 12);
  const adminId = randomUUID();

  // 2. Super Admin
  await db.insert(usersTable).values({
    id: adminId,
    email: 'admin@app.example.com',
    passwordHash: adminPasswordHash,
    fullName: 'Director Académico',
    role: UserRole.ADMIN,
    status: UserStatus.ACTIVE,
  }).onConflictDoNothing();

  // 3. Buscar o crear Curso 1
  let course = (await db.select().from(coursesTable).where(eq(coursesTable.slug, 'curso-arquitectura-hexagonal-typescript')).limit(1))[0];

  if (!course) {
    const courseId = randomUUID();
    await db.insert(coursesTable).values({
      id: courseId,
      title: 'Curso Profesional de Arquitectura Hexagonal y Clean Architecture',
      slug: 'curso-arquitectura-hexagonal-typescript',
      description: 'Aprende a diseñar sistemas modulares, desacoplados y testeables utilizando Puertos y Adaptadores con TypeScript y Node.js.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60',
      isPublished: true,
    });
    course = (await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1))[0];
  }

  // 4. Buscar o crear Módulo 1
  let moduleRow = (await db.select().from(modulesTable).where(eq(modulesTable.courseId, course.id)).limit(1))[0];
  if (!moduleRow) {
    const modId = randomUUID();
    await db.insert(modulesTable).values({
      id: modId,
      courseId: course.id,
      title: 'Módulo 1: Fundamentos y Modelo de Dominio',
      order: 1,
    });
    moduleRow = (await db.select().from(modulesTable).where(eq(modulesTable.id, modId)).limit(1))[0];
  }

  // 5. Limpiar lecciones viejas y registrar lecciones con videos funcionales
  await db.delete(lessonsTable).where(eq(lessonsTable.moduleId, moduleRow.id));

  await db.insert(lessonsTable).values([
    {
      id: randomUUID(),
      moduleId: moduleRow.id,
      title: '1. Introducción al Patrón Ports and Adapters',
      slug: 'introduccion-puertos-y-adaptadores',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSeconds: 596,
      order: 1,
      isFreePreview: true, // Lección libre
    },
    {
      id: randomUUID(),
      moduleId: moduleRow.id,
      title: '2. Creación de Entidades e Invariantes de Negocio',
      slug: 'creacion-de-entidades-invariantes',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      durationSeconds: 653,
      order: 2,
      isFreePreview: false, // VIP
    },
  ]);

  // 6. Recursos Descargables del Módulo (PDF, Word, etc.)
  await db.delete(moduleResourcesTable).where(eq(moduleResourcesTable.moduleId, moduleRow.id));

  await db.insert(moduleResourcesTable).values([
    {
      id: randomUUID(),
      moduleId: moduleRow.id,
      title: 'Guía Completa de Arquitectura Hexagonal y DDD.pdf',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'pdf',
      fileSizeBytes: 2450000,
    },
    {
      id: randomUUID(),
      moduleId: moduleRow.id,
      title: 'Plantilla de Especificación de Dominio y Casos de Uso.docx',
      fileUrl: 'https://calibre-ebook.com/downloads/demos/demo.docx',
      fileType: 'word',
      fileSizeBytes: 1800000,
    },
    {
      id: randomUUID(),
      moduleId: moduleRow.id,
      title: 'Repositorio de Código Inicial (TypeScript & Drizzle).zip',
      fileUrl: 'https://github.com/octocat/Hello-World/archive/master.zip',
      fileType: 'zip',
      fileSizeBytes: 520000,
    },
  ]);

  console.log('✅ Base de datos inicializada y poblada con cursos, clases y recursos.');
  console.log('🔑 Credenciales Admin: admin@app.example.com / Admin@Secure2026!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Error al ejecutar seed:', err);
  process.exit(1);
});
