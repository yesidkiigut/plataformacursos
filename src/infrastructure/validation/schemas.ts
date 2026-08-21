import { z } from 'zod';

export const RegisterUserSchema = z
  .object({
    fullName: z
      .string({ required_error: 'El nombre completo es obligatorio' })
      .min(2, 'El nombre debe tener al menos 2 caracteres')
      .max(100, 'El nombre no puede superar los 100 caracteres')
      .trim()
      .transform((val) => val.replace(/[<>]/g, '')),
    email: z
      .string({ required_error: 'El email es obligatorio' })
      .email('Formato de correo electrónico inválido')
      .max(255, 'El email no puede superar los 255 caracteres')
      .trim()
      .toLowerCase(),
    documentType: z
      .string()
      .min(2, 'Selecciona un tipo de identificación')
      .default('CC'),
    documentNumber: z
      .string({ required_error: 'El número de identificación es obligatorio' })
      .min(4, 'El número de documento debe tener al menos 4 caracteres')
      .max(50)
      .trim(),
    phone: z
      .string({ required_error: 'El número de teléfono o WhatsApp es obligatorio' })
      .min(7, 'El teléfono debe tener al menos 7 dígitos')
      .max(30)
      .trim(),
    address: z
      .string({ required_error: 'La dirección es obligatoria' })
      .min(4, 'La dirección debe tener al menos 4 caracteres')
      .max(255)
      .trim(),
    password: z
      .string({ required_error: 'La contraseña es obligatoria' })
      .min(8, 'La contraseña debe tener al menos 8 caracteres')
      .max(128, 'La contraseña no puede superar los 128 caracteres')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'La contraseña debe contener al menos una letra mayúscula, una minúscula y un número'
      ),
    confirmPassword: z
      .string({ required_error: 'Debes confirmar la contraseña' })
      .min(1, 'Debes confirmar tu contraseña'),
    paymentReference: z
      .string({ required_error: 'El número de comprobante o referencia es obligatorio' })
      .min(3, 'La referencia debe tener al menos 3 caracteres')
      .trim(),
    paymentAmount: z
      .number()
      .positive('El monto debe ser mayor a 0')
      .optional()
      .default(49.99),
    receiptUrl: z
      .string()
      .url('URL de comprobante inválida')
      .optional()
      .nullable(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden. Por favor verifícalas.',
    path: ['confirmPassword'],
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
