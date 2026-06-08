// Unit tests for the save-item contract (lib/validation.ts).
// Governing docs: 04-build/testing-strategy.md (unit-test Zod schemas) +
// 02-product/acceptance-criteria.md (cover the unhappy paths explicitly).

import { describe, expect, it } from 'vitest';
import { newItemSchema } from '@/lib/validation';

describe('newItemSchema', () => {
  it('accepts a valid url + title', () => {
    const r = newItemSchema.safeParse({ url: 'https://example.com/post', title: 'A post' });
    expect(r.success).toBe(true);
  });

  it('trims the title', () => {
    const r = newItemSchema.safeParse({ url: 'https://example.com', title: '  spaced  ' });
    expect(r.success && r.data.title).toBe('spaced');
  });

  it('rejects a non-url', () => {
    const r = newItemSchema.safeParse({ url: 'not a url', title: 'x' });
    expect(r.success).toBe(false);
  });

  it('rejects an empty title', () => {
    const r = newItemSchema.safeParse({ url: 'https://example.com', title: '   ' });
    expect(r.success).toBe(false);
  });

  it('rejects a missing field', () => {
    const r = newItemSchema.safeParse({ url: 'https://example.com' });
    expect(r.success).toBe(false);
  });

  it('rejects an over-long title', () => {
    const r = newItemSchema.safeParse({ url: 'https://example.com', title: 'a'.repeat(201) });
    expect(r.success).toBe(false);
  });
});
