"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { KeyRoundIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { activateKeyAction, addKeyAction, changeModelAction, deleteKeyAction } from "../api/ai-keys-actions";
import { KeyDialog, type KeyDialogTarget } from "./key-dialog";
import { MAX_KEYS, type KeyDraft, type KeyView } from "../model/key-models";

export function AiKeysManager({ keys, locale }: { keys: KeyView[]; locale: Locale }) {
  const tr = (k: string) => t(locale, k);
  const router = useRouter();
  const [target, setTarget] = useState<KeyDialogTarget | null>(null);
  const [pending, start] = useTransition();
  const full = keys.length >= MAX_KEYS;

  const act = (fn: () => Promise<{ ok: boolean }>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(tr("aiKeys.failed"));
      after?.();
      router.refresh();
    });

  const save = (draft: KeyDraft) => {
    if (target?.mode === "model") return act(() => changeModelAction(target.id, draft.model.trim()), () => setTarget(null));
    act(
      () => addKeyAction({ provider: draft.provider, model: draft.model.trim(), baseUrl: draft.baseUrl.trim(), key: draft.key.trim() }),
      () => setTarget(null),
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5" data-testid="ai-keys">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-bold">{tr("aiKeys.title")}</h1>
        <p className="text-sm text-muted-foreground">{tr("aiKeys.intro")}</p>
      </header>

      {keys.length === 0 ? (
        <p role="status" className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm" data-testid="ai-keys-empty">
          <b>{tr("aiKeys.need")}</b> {tr("aiKeys.emptyHint")}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {keys.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card px-4 py-3" data-testid="ai-key-row">
              <KeyRoundIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0 flex-1">
                <b>{tr(`aiKeys.p.${k.provider}`)}</b> · <span className="break-all">{k.model}</span>
                <div className="text-sm text-muted-foreground">••••{k.last4}</div>
              </div>
              <Button
                variant="ghost"
                className="size-11 p-0"
                disabled={pending}
                aria-label={`${tr("aiKeys.change")} ••••${k.last4}`}
                onClick={() => setTarget({ mode: "model", id: k.id, provider: k.provider, model: k.model })}
              >
                <PencilIcon className="size-5" aria-hidden />
              </Button>
              {k.active ? (
                <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">{tr("aiKeys.inUse")}</span>
              ) : (
                <Button variant="outline" className="h-11" disabled={pending} onClick={() => act(() => activateKeyAction(k.id))}>
                  {tr("aiKeys.use")}
                </Button>
              )}
              <Button
                variant="ghost"
                className="size-11 p-0"
                disabled={pending}
                aria-label={`${tr("aiKeys.delete")} ••••${k.last4}`}
                onClick={() => act(() => deleteKeyAction(k.id))}
              >
                <Trash2Icon className="size-5" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col items-start gap-1">
        <Button className="h-11 font-bold" disabled={full} onClick={() => setTarget({ mode: "add" })}>
          {tr("aiKeys.add")}
        </Button>
        {full && (
          <p role="status" className="text-sm text-muted-foreground">
            {tr("aiKeys.maxHint")} · {tr("aiKeys.full")}
          </p>
        )}
      </div>

      {target && (
        <KeyDialog
          target={target}
          locale={locale}
          pending={pending}
          onClose={() => setTarget(null)}
          onSubmit={save}
        />
      )}
    </div>
  );
}
