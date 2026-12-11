import { z } from 'zod';

/**
 * Login Form Schema
 */
export const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or username is required').trim(),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

/**
 * Register Form Schema
 * Note: Role is not included - defaults to Visitor on backend
 */
export const registerSchema = z
  .object({
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Invalid email address')
      .trim(),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(50, 'Username must not exceed 50 characters')
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        'Username can only contain letters, numbers, underscores, and hyphens'
      )
      .trim(),
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must not exceed 100 characters')
      .trim(),
    phone: z
      .string()
      .min(1, 'Phone number is required')
      .regex(
        /^\+?[1-9]\d{1,14}$/,
        'Invalid phone number format (use international format: +1234567890)'
      )
      .trim(),
    faculty: z
      .string()
      .min(2, 'Faculty is required')
      .max(100, 'Faculty must not exceed 100 characters')
      .trim(),
    university: z
      .string()
      .min(2, 'University is required')
      .max(100, 'University must not exceed 100 characters')
      .trim(),
    academic_year: z.coerce
      .number()
      .int('Academic year must be a whole number')
      .min(1, 'Academic year must be at least 1')
      .max(6, 'Academic year must not exceed 6'),
    major: z
      .string()
      .max(100, 'Major must not exceed 100 characters')
      .trim()
      .optional()
      .default('General'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password must not exceed 100 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&#)'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    // CV is optional at registration — backend accepts it but does not require it
    cv: z
      .any()
      .optional()
      .refine(files => {
        // Allow null / undefined / empty FileList (file not selected)
        if (!files) return true;
        if (files instanceof FileList && files.length === 0) return true;
        // If a file is provided, validate PDF type (with filename fallback for mobile browsers that omit MIME type)
        const file = files instanceof FileList ? files[0] : files;
        if (!file) return false;
        const isPdfMime = file.type === 'application/pdf';
        const isPdfFallback =
          (!file.type || file.type === 'application/octet-stream') &&
          typeof file.name === 'string' &&
          file.name.toLowerCase().endsWith('.pdf');
        return isPdfMime || isPdfFallback;
      }, 'Only PDF files are allowed')
      .refine(files => {
        if (!files) return true;
        if (files instanceof FileList && files.length === 0) return true;
        const file = files instanceof FileList ? files[0] : files;
        return file ? file.size <= 5 * 1024 * 1024 : true;
      }, 'Max file size is 5MB'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
