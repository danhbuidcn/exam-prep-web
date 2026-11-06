import type { Context } from "hono";
import { ZodError } from "zod";

export type ErrorCode = "unauthorized" | "validation_error" | "not_found" | "internal";

const STATUS = { unauthorized: 401, validation_error: 400, not_found: 404, internal: 500 } as const;

export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** Every failure leaves the API as `{ error: { code, message } }`. */
export function onError(err: Error, c: Context) {
  if (err instanceof ApiError) return c.json({ error: { code: err.code, message: err.message } }, STATUS[err.code]);
  if (err instanceof ZodError) {
    const message = err.issues.map((i) => i.message).join("; ");
    return c.json({ error: { code: "validation_error", message } }, 400);
  }
  console.error(err);
  return c.json({ error: { code: "internal", message: "Internal error" } }, 500);
}
