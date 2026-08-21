import { z } from 'zod';

// 1. User Authentication & Registration Schemas
export const RegisterUserSchema = z
  .object({
    fullName: z
      .string({ required_error: 'El nombre completo es obligatorio' })
      .min(2, 'El nombre debe tener al menos 2 caracteres')
      .max(100)
      .trim()
      .transform((val) => val.replace(/[<>]/g, '')),
    email: z
      .string({ required_error: 'El email es obligatorio' })
      .email('Formato de correo electrónico inválido')
      .max(255)
      .trim()
      .toLowerCase(),
    documentType: z.string().min(2).default('CC'),
    documentNumber: z.string().min(4).max(50).trim(),
    phone: z.string().min(7).max(30).trim(),
    address: z.string().min(4).max(255).trim(),
    password: z
      .string({ required_error: 'La contraseña es obligatoria' })
      .min(8, 'La contraseña debe contener al menos 8 caracteres')
      .max(128)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'La contraseña debe contener mayúscula, minúscula y número'
      ),
    confirmPassword: z.string().min(1, 'Debes confirmar tu contraseña'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export const LoginUserSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(1),
});

// 2. Payment Record Schema
export const CreatePaymentRecordSchema = z.object({
  referenceNumber: z.string().min(3).max(100).trim(),
  amount: z.number().positive('El monto debe ser mayor a 0'),
  receiptUrl: z.string().url('URL del comprobante inválida').optional().nullable(),
});

// 3. Course Schemas
export const CreateCourseSchema = z.object({
  title: z.string().min(3).max(255).trim(),
  slug: z
    .string()
    .min(3)
    .max(255)
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'El slug solo puede contener letras minúsculas, números y guiones'),
  description: z.string().min(10).trim(),
  thumbnailUrl: z.string().url('URL del thumbnail inválida').trim(),
  isPublished: z.boolean().optional().default(false),
});

// 4. Module Schemas
export const CreateModuleSchema = z.object({
  courseId: z.string().uuid('El courseId debe ser un UUID válido'),
  title: z.string().min(3).max(255).trim(),
  order: z.number().int().positive().default(1),
});

// 5. Lesson Schemas
export const CreateLessonSchema = z.object({
  moduleId: z.string().uuid('El moduleId debe ser un UUID válido'),
  title: z.string().min(3).max(255).trim(),
  slug: z
    .string()
    .min(3)
    .max(255)
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'El slug solo puede contener letras minúsculas, números y guiones'),
  videoUrl: z.string().url('URL del video inválida').trim(),
  durationSeconds: z.number().int().nonnegative().default(0),
  order: z.number().int().positive().default(1),
  isFreePreview: z.boolean().optional().default(false),
});

// 6. User Progress Schema
export const UpdateUserProgressSchema = z.object({
  lessonId: z.string().uuid('El lessonId debe ser un UUID válido'),
  lastWatchedSeconds: z.number().int().nonnegative(),
  completed: z.boolean().optional(),
});
