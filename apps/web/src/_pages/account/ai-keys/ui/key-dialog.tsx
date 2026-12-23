"use client";

import { useState } from "react";
import { t, type Locale } from "@exam-prep/i18n";
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, Input } from "@/shared/ui";
import { MODELS, PROVIDERS, validateKeyDraft, type KeyDraft, type KeyProvider } from "../model/key-models";

const field = "h-11 text-base";
const select = `${field} rounded-lg border border-input bg-transparent px-2.5`;
const MANUAL = "__manual__";

export type KeyDialogTarget = { mode: "add" } | { mode: "model"; id: string; provider: KeyProvider; model: string };

const initial = (target: KeyDialogTarget): KeyDraft =>
  target.mode === "add"
    ? { provider: "gemini", model: MODELS.gemini[0], baseUrl: "", key: "" }
    : { provider: target.provider, model: target.model, baseUrl: "", key: "" };

/** Pop up for adding a key or changing a saved key's model. Mount it only while open: closing unmounts and clears the form. */
export function KeyDialog({
  target,
  locale,
  pending,
  onClose,
  onSubmit,
}: {
  target: KeyDialogTarget;
  locale: Locale;
  pending: boolean;
  onClose: () => void;
  onSubmit: (draft: KeyDraft) => void;
}) {
  const tr = (k: string) => t(locale, k);
  const add = target.mode === "add";
  const [draft, setDraft] = useState<KeyDraft>(() => initial(target));
  const [manual, setManual] = useState(() => !add && !MODELS[draft.provider].includes(draft.model));
  const [error, setError] = useState<string | null>(null);
  const list = MODELS[draft.provider];
  const typed = manual || list.length === 0;

  const pickProvider = (provider: KeyProvider) => {
    setManual(false);
    setDraft({ ...draft, provider, model: MODELS[provider][0] ?? "" });
  };
  const pickModel = (v: string) => {
    if (v === MANUAL) {
      setManual(true);
      setDraft({ ...draft, model: "" });
    } else setDraft({ ...draft, model: v });
  };
  const submit = () => {
    const err = add ? validateKeyDraft(draft) : draft.model.trim() ? null : "aiKeys.errModel";
    setError(err);
    if (!err) onSubmit(draft);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-md" showCloseButton data-testid="key-dialog">
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <DialogHeader className="p-4 pr-12">
            <DialogTitle className="text-base font-bold">{tr(add ? "aiKeys.add" : "aiKeys.change")}</DialogTitle>
          </DialogHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4">
            {add && (
              <label className="flex flex-col gap-1 text-sm font-medium">
                {tr("aiKeys.provider")}
                <select className={select} value={draft.provider} onChange={(e) => pickProvider(e.target.value as KeyProvider)}>
                  {PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {tr(`aiKeys.p.${p}`)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {add && draft.provider === "other" && (
              <label className="flex flex-col gap-1 text-sm font-medium">
                {tr("aiKeys.url")}
                <Input
                  className={field}
                  inputMode="url"
                  placeholder="https://api.example.com/v1"
                  value={draft.baseUrl}
                  onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
                />
              </label>
            )}
            {list.length > 0 && (
              <label className="flex flex-col gap-1 text-sm font-medium">
                {tr("aiKeys.model")}
                <select className={select} value={typed ? MANUAL : draft.model} onChange={(e) => pickModel(e.target.value)}>
                  {list.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                  <option value={MANUAL}>{tr("aiKeys.manual")}</option>
                </select>
              </label>
            )}
            {typed && (
              <div className="flex flex-col gap-1">
                <label className="flex flex-col gap-1 text-sm font-medium">
                  {tr("aiKeys.modelName")}
                  <Input className={field} value={draft.model} onChange={(e) => setDraft({ ...draft, model: e.target.value })} />
                </label>
                {!add && manual && draft.model === target.model && <span className="text-xs text-muted-foreground">{tr("aiKeys.manualNote")}</span>}
              </div>
            )}
            {add && (
              <label className="flex flex-col gap-1 text-sm font-medium">
                {tr("aiKeys.key")}
                <Input
                  className={field}
                  type="password"
                  autoComplete="off"
                  value={draft.key}
                  onChange={(e) => setDraft({ ...draft, key: e.target.value })}
                />
              </label>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {tr(error)}
              </p>
            )}
            {add && <p className="text-xs text-muted-foreground">{tr("aiKeys.privacy")}</p>}
          </div>
          <DialogFooter className="m-0 flex-row justify-end">
            <Button type="button" variant="outline" className="h-11 min-w-24" onClick={onClose}>
              {tr("aiKeys.cancel")}
            </Button>
            <Button type="submit" className="h-11 min-w-24 font-bold" disabled={pending}>
              {tr(add ? "aiKeys.save" : "aiKeys.saveModel")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
