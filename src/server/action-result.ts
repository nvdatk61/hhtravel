import type { ZodError } from "zod";

/** Shared shape every admin server action's form state returns. Extend it, don't duplicate it. */
export type ActionResult = { error?: string; success?: string };

/** The message of a Zod parse failure's first issue, or a generic fallback. */
export function firstZodMessage(error: ZodError, fallback = "Dữ liệu không hợp lệ"): string {
  return error.issues[0]?.message ?? fallback;
}
