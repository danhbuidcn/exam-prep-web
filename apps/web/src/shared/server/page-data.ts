import "server-only";
import { notFound } from "next/navigation";
import { toLocale } from "@exam-prep/i18n";
import { callApi, failureStatus, getProfile } from "./api-client";

export async function getOr404<T>(path: string): Promise<T> {
  try {
    return await callApi<T>("GET", path);
  } catch (error) {
    const status = failureStatus(error);
    if (status === 404 || status === 400) notFound();
    throw error;
  }
}

export const getLocale = async () => toLocale((await getProfile()).locale);
