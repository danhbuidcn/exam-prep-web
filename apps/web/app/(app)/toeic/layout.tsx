import { notFound } from "next/navigation";
import { isProgram } from "@/lib/nav";

export default function ToeicLayout({ children }: { children: React.ReactNode }) {
  if (!isProgram("toeic")) notFound();
  return children;
}
