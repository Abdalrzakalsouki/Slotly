import { z } from 'zod';

export const envSchema = z.object({
  POSTGRES_USER: z
    .string({ message: 'POSTGRES_USER is require to start the server' })
    .min(1),
  POSTGRES_PASSWORD: z
    .string({ message: 'POSTGRES_PASSWORD is require to start the server' })
    .min(1),
  POSTGRES_DB: z
    .string({ message: 'POSTGRES_DB is require to start the server' })
    .min(1),
  REDIS_PASSWORD: z.string().optional(),
  MP_MAX_MESSAGES: z.coerce
    .number({ message: 'MP_MAX_MESSAGES is require to start the server' })
    .int()
    .min(1),
  MP_DATABASE: z
    .string({ message: 'MP_DATABASE is require to start the server' })
    .min(1),
});
