import { z } from 'zod';

const SAFE_REQUEST_ID_REGEX = /^[A-Za-z0-9._-]+$/;

const maxLength = 36;

const requestIdSchema = z
  .string()
  .min(1, 'Request ID cannot be empty')
  .max(maxLength, `Request ID must be at most ${maxLength} characters`)
  .regex(SAFE_REQUEST_ID_REGEX, 'Request ID contains invalid characters');

export function parseRequestId(rawHeader: unknown): string | undefined {
  const normalized = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
  const result = requestIdSchema.safeParse(normalized);
  return result.success ? result.data : undefined;
}
