import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { AppError, ERROR_CATALOG, type ErrorCode, type ErrorParams } from "@exam-prep/shared";
import { ZodError } from "zod";

const errorBody = (code: ErrorCode, message: string, params: ErrorParams = {}) => ({
  error: { code, message, ...(Object.keys(params).length ? { params } : {}) },
});

export function onError(error: Error, context: Context) {
  if (error instanceof AppError)
    return context.json(errorBody(error.code, error.message, error.params), error.status as ContentfulStatusCode);
  if (error instanceof ZodError) {
    const message = error.issues.map((issue) => issue.message).join("; ");
    return context.json(errorBody("validation_error", message), 400);
  }
  console.error(error);
  return context.json(errorBody("internal", ERROR_CATALOG.internal.message), 500);
}

export const notFoundResponse = (context: Context) => context.json(errorBody("not_found", ERROR_CATALOG.not_found.message), 404);
