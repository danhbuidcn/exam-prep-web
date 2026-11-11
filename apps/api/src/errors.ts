import type { Context } from "hono";
import { ConflictError, ImportTooLargeError, NotFoundError } from "@exam-prep/core";
import { ZodError } from "zod";

export type ErrorCode = "unauthorized" | "validation_error" | "not_found" | "conflict" | "internal";

const STATUS = { unauthorized: 401, validation_error: 400, not_found: 404, conflict: 409, internal: 500 } as const;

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
  if (err instanceof NotFoundError) return c.json({ error: { code: "not_found", message: err.message } }, 404);
  if (err instanceof ConflictError) return c.json({ error: { code: "conflict", message: err.message } }, 409);
  if (err instanceof ImportTooLargeError) return c.json({ error: { code: "validation_error", message: err.message } }, 400);
  if (err instanceof ZodError) {
    const message = err.issues.map((i) => i.message).join("; ");
    return c.json({ error: { code: "validation_error", message } }, 400);
  }
  console.error(err);
  return c.json({ error: { code: "internal", message: "Internal error" } }, 500);
}
