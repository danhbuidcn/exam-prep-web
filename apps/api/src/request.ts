import { AppError } from "@exam-prep/shared";

export async function readJson(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new AppError("body_not_json");
  }
}

export const csvList = (value: string | undefined) => (value ? value.split(",").filter(Boolean) : undefined);

export const offsetOf = (value: string | undefined) => Math.max(0, Number(value) || 0);
