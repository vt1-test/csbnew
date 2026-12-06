import { z } from 'zod';

/**
 * Postgres accepts any canonical hex UUID, including seed IDs such as
 * 11111111-1111-1111-1111-111111111111 that carry no RFC version.
 * Zod 4's .uuid() rejects those, so validate the wire format ourselves.
 */
export const uuidSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, 'Invalid UUID');
