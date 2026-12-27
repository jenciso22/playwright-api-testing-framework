import type { APIResponse } from '@playwright/test';
import type { z } from 'zod';

/** Parses a response body against a zod schema; throws with every mismatching field if it doesn't fit */
export async function parseJson<T extends z.ZodType>(response: APIResponse, schema: T): Promise<z.infer<T>> {
  return schema.parse(await response.json());
}
