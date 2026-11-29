import { z } from 'zod';

export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  message: { min: 10, max: 5000 },
} as const;

export const contactSchema = z.object({
  name: z
    .string()
    .refine((value) => !/[\r\n]/.test(value), 'Enter your name')
    .pipe(
      z
        .string()
        .trim()
        .min(CONTACT_LIMITS.name.min, 'Enter your name')
        .max(CONTACT_LIMITS.name.max, 'Enter your name'),
    ),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .max(CONTACT_LIMITS.email.max, 'Enter a valid email address'),
  message: z
    .string()
    .trim()
    .min(
      CONTACT_LIMITS.message.min,
      'Add a few details about the role or project',
    )
    .max(
      CONTACT_LIMITS.message.max,
      'Add a few details about the role or project',
    ),
  company_url: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
