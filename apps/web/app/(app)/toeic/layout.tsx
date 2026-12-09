import { notFound } from "next/navigation";
import { isProgram } from "@/shared/config";

export default function ToeicLayout({ children }: { children: React.ReactNode }) {
  if (!isProgram("toeic")) notFound();
  return children;
}
