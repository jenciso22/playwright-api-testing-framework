import { z } from 'zod';

export const tokenResponseSchema = z.strictObject({ token: z.string().min(1) });

export const authErrorSchema = z.strictObject({ reason: z.string() });
