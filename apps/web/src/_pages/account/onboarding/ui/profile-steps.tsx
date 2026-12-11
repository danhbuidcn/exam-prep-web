"use client";

import { Input, Label } from "@/shared/ui";
import type { StepProps } from "./step-props";
import { GRID, Option } from "./wizard-option";

const PURPOSES = ["study", "immigration", "work", "personal"] as const;
const EXPERIENCES = ["first", "mock", "real"] as const;
const TARGET_BANDS = [5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];
const BAND_CHOICES = Array.from({ length: 17 }, (_, i) => 1 + i * 0.5);
const SKILLS = [
  ["listening", 0.5],
  ["reading", 0.5],
  ["writing", -0.5],
  ["speaking", -0.5],
] as const;
const clampBand = (n: number) => Math.min(9, Math.max(4, n));

export function NameStep({ d, set, tr }: StepProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="display_name">{tr("obName")}</Label>
      <Input
        id="display_name"
        value={d.display_name}
        maxLength={50}
        autoComplete="given-name"
        className="h-10"
        onChange={(e) => set({ display_name: e.target.value })}
      />
    </div>
  );
}

export function PurposeStep({ d, set, tr }: StepProps) {
  return (
    <div className={GRID} role="radiogroup">
      {PURPOSES.map((p) => (
        <Option key={p} on={d.purpose === p} label={tr(`purpose.${p}`)} onClick={() => set({ purpose: p })} />
      ))}
    </div>
  );
}

export function ModuleStep({ d, set, tr }: StepProps) {
  return (
    <div className="grid gap-3" role="radiogroup">
      <Option on={d.ielts_module === "academic"} label={tr("moduleAcademic")} onClick={() => set({ ielts_module: "academic" })} />
      <Option on={d.ielts_module === "general"} label={tr("moduleGeneral")} onClick={() => set({ ielts_module: "general" })} />
      <Option
        on={d.ielts_module === "unsure"}
        label={tr("moduleUnsure")}
        hint={tr("moduleUnsureHint")}
        onClick={() => set({ ielts_module: "unsure" })}
      />
    </div>
  );
}

export function ExperienceStep({ d, set, tr }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
        {EXPERIENCES.map((x) => (
          <Option key={x} on={d.exam_experience === x} label={tr(`experience.${x}`)} onClick={() => set({ exam_experience: x })} />
        ))}
      </div>
      {d.exam_experience && d.exam_experience !== "first" && (
        <div className="space-y-1.5">
          <Label htmlFor="current_band">{tr("obCurrentBand")}</Label>
          <select
            id="current_band"
            className="h-10 w-full rounded-md border bg-background px-3"
            value={d.current_band ?? ""}
            onChange={(e) => set({ current_band: e.target.value === "" ? null : Number(e.target.value) })}
          >
            <option value="">{tr("obBandUnknown")}</option>
            {BAND_CHOICES.map((b) => (
              <option key={b} value={b}>
                {b.toFixed(1)}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

export function TargetStep({ d, set, tr }: StepProps) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-3" role="radiogroup">
        {TARGET_BANDS.map((b) => (
          <Option key={b} on={d.target_overall === b} label={b.toFixed(1)} onClick={() => set({ target_overall: b })} />
        ))}
      </div>
      <div>
        <p className="mb-2 text-sm font-medium">{tr("obSkillTargets")}</p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SKILLS.map(([skill, delta]) => (
            <li key={skill} className="rounded-lg border p-3 text-sm">
              <span className="block text-muted-foreground">{tr(`skill.${skill}`)}</span>
              <b className="text-lg">{clampBand(d.target_overall + delta).toFixed(1)}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
