// lib/validation.ts — the contract for saving an item.
// Governing docs: 03-design/api-contract-design.md (schema is the contract; types
// inferred, never hand-duplicated) + 04-build/coding-standards.md rule 9 (validate
// all external input at the boundary). zod 4 top-level string-format APIs.

import { z } from 'zod';

export const newItemSchema = z.object({
  url: z.url({ message: 'Enter a valid URL (including http(s)://).' }).max(2048),
  title: z.string().trim().min(1, 'Give it a title.').max(200),
});

// Single source of truth for the add-item input shape.
export type NewItemInput = z.infer<typeof newItemSchema>;
