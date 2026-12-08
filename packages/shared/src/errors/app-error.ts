import { ERROR_CATALOG, type ErrorCode } from "./error-catalog";

export type ErrorParams = Record<string, string | number>;

const fillTemplate = (template: string, params: ErrorParams) =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in params ? String(params[name]) : placeholder));

export class AppError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    readonly params: ErrorParams = {},
  ) {
    super(fillTemplate(ERROR_CATALOG[code].message, params));
    this.status = ERROR_CATALOG[code].status;
  }
}
