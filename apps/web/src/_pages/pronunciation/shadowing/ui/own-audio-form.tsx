"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { deleteOwnAudioAction, saveOwnAudioAction, startOwnAudioAction } from "@/shared/api";
import { Button } from "@/shared/ui";
import { Input } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

const MAX_BYTES = 15 * 1024 * 1024;
const MAX_SECONDS = 600;
const TYPES = ["audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/wav", "audio/x-wav", "audio/webm", "audio/ogg"];
const BUCKET = "shadowing-user-audio";

function audioSeconds(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const el = new Audio();
    const done = (fn: () => void) => {
      URL.revokeObjectURL(url);
      fn();
    };
    el.onloadedmetadata = () => done(() => (Number.isFinite(el.duration) ? resolve(el.duration) : reject(new Error("length"))));
    el.onerror = () => done(() => reject(new Error("read")));
    el.src = url;
  });
}

export function OwnAudioForm({ locale }: { locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || busy) return;
    setError(null);
    if (!TYPES.includes(file.type)) return setError(tr("shadowing.own.errType"));
    if (file.size > MAX_BYTES) return setError(tr("shadowing.own.errSize"));
    setBusy(true);
    try {
      const durationSeconds = await audioSeconds(file).catch(() => 0);
      if (!durationSeconds) return setError(tr("shadowing.own.errMeta"));
      if (durationSeconds > MAX_SECONDS) return setError(tr("shadowing.own.errLong"));
      const start = await startOwnAudioAction(file.type, file.size);
      if (!start.ok)
        return setError(
          tr(
            start.reason === "limit"
              ? "shadowing.own.errLimit"
              : start.reason === "invalid"
                ? "shadowing.own.errInvalid"
                : "shadowing.own.errGeneric",
          ),
        );
      const { createBrowserClient } = await import("@supabase/ssr");
      const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      const up = await supabase.storage.from(BUCKET).uploadToSignedUrl(start.path, start.token, file, { contentType: file.type });
      if (up.error) return setError(tr("shadowing.own.errGeneric"));
      const saved = await saveOwnAudioAction({
        title: title.trim() || file.name.replace(/\.[^.]+$/, ""),
        transcript,
        durationSeconds,
        path: start.path,
      });
      if (!saved.ok)
        return setError(
          tr(
            saved.reason === "limit"
              ? "shadowing.own.errLimit"
              : saved.reason === "invalid"
                ? "shadowing.own.errInvalid"
                : "shadowing.own.errGeneric",
          ),
        );
      toast(tr("shadowing.own.done"));
      setOpen(false);
      setFile(null);
      setTitle("");
      setTranscript("");
      router.refresh();
    } catch {
      setError(tr("shadowing.own.errGeneric"));
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <Button type="button" variant="outline" onClick={() => setOpen(true)} data-testid="own-add">
        <Plus className="size-4" aria-hidden /> {tr("shadowing.own.add")}
      </Button>
    );
  }
  const field = "flex flex-col gap-1.5 text-sm font-medium";
  return (
    <form onSubmit={submit} className="w-full space-y-3 rounded-2xl border bg-card p-4 text-left" data-testid="own-form">
      <label className={field}>
        {tr("shadowing.own.file")}
        <Input
          type="file"
          accept="audio/*"
          required
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          data-testid="own-file"
          className="h-auto py-1.5"
        />
      </label>
      <label className={field}>
        {tr("shadowing.own.title")}
        <Input value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} data-testid="own-title" />
      </label>
      <label className={field}>
        {tr("shadowing.own.transcript")}
        <textarea
          required
          rows={6}
          value={transcript}
          maxLength={30000}
          onChange={(e) => setTranscript(e.target.value)}
          data-testid="own-transcript"
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={busy || !file}>
          {busy ? tr("shadowing.own.uploading") : tr("shadowing.own.submit")}
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => setOpen(false)}>
          ✕
        </Button>
      </div>
    </form>
  );
}

export function DeleteOwnButton({ id, name, locale }: { id: string; name: string; locale: Locale }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        if (!sure) return setSure(true);
        setBusy(true);
        const result = await deleteOwnAudioAction(id);
        setBusy(false);
        setSure(false);
        if (result.ok) {
          toast(t(locale, "shadowing.own.deleted"));
          router.refresh();
        } else toast(t(locale, "shadowing.own.errGeneric"));
      }}
      onBlur={() => setSure(false)}
      aria-label={fill(t(locale, "shadowing.own.delete"), { name })}
      className="absolute bottom-2 right-2 rounded-md bg-card/95 px-2 text-xs font-semibold text-destructive hover:underline max-md:min-h-11"
    >
      {t(locale, sure ? "shadowing.own.sure" : "shadowing.own.deleteShort")}
    </button>
  );
}
