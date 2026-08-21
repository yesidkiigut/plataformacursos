import { z } from 'zod';

export const RegisterUserSchema = z.object({
  email: z
    .string({ required_error: 'El email es obligatorio' })
    .email('Formato de correo electrónico inválido')
    .max(255, 'El email no puede superar los 255 caracteres')
    .trim()
    .toLowerCase(),
  password: z
    .string({ required_error: 'La contraseña es obligatoria' })
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(128, 'La contraseña no puede superar los 128 caracteres')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'La contraseña debe contener al menos una letra mayúscula, una minúscula y un número'
    ),
  fullName: z
    .string({ required_error: 'El nombre completo es obligatorio' })
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede superar los 100 caracteres')
    .trim()
    // Sanitize against HTML/Script injection
    .transform((val) => val.replace(/[<>]/g, '')),
});

export const LoginUserSchema = z.object({
  email: z
    .string({ required_error: 'El email es obligatorio' })
    .email('Formato de correo electrónico inválido')
    .max(255)
    .trim()
    .toLowerCase(),
  password: z
    .string({ required_error: 'La contraseña es obligatoria' })
    .min(1, 'Debes ingresar tu contraseña'),
});

export const ApproveUserSchema = z.object({
  targetUserId: z
    .string({ required_error: 'El ID del usuario objetivo es obligatorio' })
    .uuid('El targetUserId debe ser un UUID válido'),
  reason: z
    .string()
    .max(500, 'El motivo no puede exceder 500 caracteres')
    .optional()
    .transform((val) => (val ? val.replace(/[<>]/g, '').trim() : undefined)),
});

export type RegisterUserDto = z.infer<typeof RegisterUserSchema>;
export type LoginUserDto = z.infer<typeof LoginUserSchema>;
export type ApproveUserDto = z.infer<typeof ApproveUserSchema>;
