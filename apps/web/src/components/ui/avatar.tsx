import { cn } from "@/lib/utils";

/** Round initial of the user's name (or email). Sidebar uses 36px; Account on phones uses `lg` (72px). */
export function Avatar({ name, email, size = "md" }: { name: string | null; email: string; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary font-semibold uppercase text-primary-foreground",
        size === "lg" ? "size-[72px] text-[28px]" : "size-9 text-sm",
      )}
    >
      {(name || email).charAt(0) || "?"}
    </span>
  );
}
