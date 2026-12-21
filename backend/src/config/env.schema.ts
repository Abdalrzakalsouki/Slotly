import { z } from 'zod';

export const envSchema = z.object({
  DATABASE_URL: z
    .string({ message: 'DATABASE_URL is required to start the server' })
    .min(1, 'DATABASE_URL cannot be empty'),
  REDIS_URL: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().optional(),
  ),
  PORT: z.coerce.number().min(1).max(65535).default(3000),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
});

export type ENV = z.infer<typeof envSchema>;
