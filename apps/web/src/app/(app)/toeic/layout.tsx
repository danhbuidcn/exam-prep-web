import { notFound } from "next/navigation";
import { isProgram } from "@/lib/nav";

/** TOEIC pages stay in the code but are hidden until the program is listed in `PROGRAMS`. */
export default function ToeicLayout({ children }: { children: React.ReactNode }) {
  if (!isProgram("toeic")) notFound();
  return children;
}
