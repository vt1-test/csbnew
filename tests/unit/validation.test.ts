import { describe, expect, it } from 'vitest';
import { uuidSchema } from '@/lib/validation';

describe('uuidSchema', () => {
  it('accepts the seed UUID that Postgres stores', () => {
    expect(uuidSchema.safeParse('11111111-1111-1111-1111-111111111111').success).toBe(true);
  });

  it('accepts a versioned UUID', () => {
    expect(uuidSchema.safeParse('15378543-4610-4853-8ef3-8127098c2960').success).toBe(true);
  });

  it('trims surrounding whitespace', () => {
    const result = uuidSchema.safeParse('  11111111-1111-1111-1111-111111111111  ');
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toBe('11111111-1111-1111-1111-111111111111');
  });

  it('rejects a slug or malformed value', () => {
    expect(uuidSchema.safeParse('workplace-communication').success).toBe(false);
    expect(uuidSchema.safeParse('11111111-1111-1111-1111').success).toBe(false);
  });
});
