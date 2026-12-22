"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { KeyRoundIcon, Trash2Icon } from "lucide-react";
import { Button, Input } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { activateKeyAction, addKeyAction, deleteKeyAction } from "../api/ai-keys-actions";
import { MAX_KEYS, MODELS, PROVIDERS, validateKeyDraft, type KeyDraft, type KeyProvider, type KeyView } from "../model/key-models";

const empty: KeyDraft = { provider: "gemini", model: MODELS.gemini[0], baseUrl: "", key: "" };
const field = "h-11 text-base";

export function AiKeysManager({ keys, locale }: { keys: KeyView[]; locale: Locale }) {
  const tr = (k: string) => t(locale, k);
  const router = useRouter();
  const [draft, setDraft] = useState<KeyDraft>(empty);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const full = keys.length >= MAX_KEYS;

  const act = (fn: () => Promise<{ ok: boolean }>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(tr("aiKeys.failed"));
      after?.();
      router.refresh();
    });

  const pickProvider = (provider: KeyProvider) => setDraft({ ...draft, provider, model: MODELS[provider][0] ?? "" });
  const save = () => {
    const err = validateKeyDraft(draft);
    setError(err);
    if (err) return;
    act(
      () => addKeyAction({ provider: draft.provider, model: draft.model.trim(), baseUrl: draft.baseUrl.trim(), key: draft.key.trim() }),
      () => setDraft(empty),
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

      {full ? (
        <p role="status" className="text-sm text-muted-foreground">
          {tr("aiKeys.full")}
        </p>
      ) : (
        <form
          className="flex flex-col gap-3 rounded-2xl border bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <h2 className="font-bold">{tr("aiKeys.add")}</h2>
          <label className="flex flex-col gap-1 text-sm font-medium">
            {tr("aiKeys.provider")}
            <select
              className={`${field} rounded-lg border border-input bg-transparent px-2.5`}
              value={draft.provider}
              onChange={(e) => pickProvider(e.target.value as KeyProvider)}
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {tr(`aiKeys.p.${p}`)}
                </option>
              ))}
            </select>
          </label>
          {draft.provider === "other" && (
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
          <label className="flex flex-col gap-1 text-sm font-medium">
            {tr("aiKeys.model")}
            <Input
              className={field}
              list="ai-key-models"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
            />
            <datalist id="ai-key-models">
              {MODELS[draft.provider].map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </label>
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
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {tr(error)}
            </p>
          )}
          <Button type="submit" className="h-11 font-bold" disabled={pending}>
            {tr("aiKeys.save")}
          </Button>
          <p className="text-xs text-muted-foreground">{tr("aiKeys.privacy")}</p>
        </form>
      )}
    </div>
  );
}
