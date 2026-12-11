import { Check, Lock } from "lucide-react";
import type { Lesson } from "@exam-prep/core/src/modules/lesson/domain/types";
import { cn } from "@/shared/lib";

export function Outline({ lesson, part, tr }: { lesson: Lesson; part: number; tr: (key: string) => string }) {
  return (
    <div className="space-y-5 p-4">
      <div>
        <small className="text-muted-foreground">{tr("s6.lessons.outline.goals")}</small>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
          {lesson.goals.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </div>
      <div>
        <small className="text-muted-foreground">{tr("s6.lessons.outline.parts")}</small>
        <ol className="mt-1 space-y-1">
          {lesson.sections.map((s, i) => {
            const st = i < part ? "done" : i === part ? "cur" : "todo";
            return (
              <li
                key={s.id}
                aria-current={st === "cur" ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2 py-2 text-sm",
                  st === "cur" && "bg-primary/10 font-semibold text-primary-text",
                  st === "todo" && "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs",
                    st === "done" ? "bg-success/12 text-success" : "bg-muted",
                  )}
                >
                  {st === "done" ? (
                    <Check className="size-3.5" aria-hidden />
                  ) : st === "todo" ? (
                    <Lock className="size-3.5" aria-hidden />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="min-w-0 break-words">{s.title}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
