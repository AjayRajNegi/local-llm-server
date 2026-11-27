import { LayaResponseSchema } from "../schemas";

/**
 * Laya's System One response in the user's working setup is already Jev-like:
 * { model, answers, usage, ...routing metadata }.
 *
 * Preserve that wire shape rather than inventing a second grading schema.
 * Validation ensures the minimum response structure is present; passthrough
 * preserves provider-specific fields such as routing and diagnostics.
 */
export function toJevCompatibleResponse(value: unknown): Record<string, unknown> {
  const parsed = LayaResponseSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error("Laya response did not contain the expected System One structure");
  }
  return parsed.data as Record<string, unknown>;
}
