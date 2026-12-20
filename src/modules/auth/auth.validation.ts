import { z } from 'zod';

const signupSchema = z.object({
   name: z.string().trim().min(1, 'Name is required'),
   email: z.email('Email must be a valid email'),
   password: z.string().min(6, 'Password must be at least 6 characters'),
   role: z.enum(['attendee', 'organizer']).optional(),
});

const loginSchema = z.object({
   email: z.email('Email must be a valid email'),
   password: z.string().min(1, 'Password is required'),
});

export const authValidation = {
   signupSchema,
   loginSchema,
};
