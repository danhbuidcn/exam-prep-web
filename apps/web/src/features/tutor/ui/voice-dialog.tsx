"use client";

import { useEffect, useState } from "react";
import { Mic } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/ui";
import { cn } from "@/shared/lib";
import type { DictationError } from "../model/use-dictation";

const BARS = [0.5, 0.8, 0.35, 1, 0.6, 0.9, 0.4, 0.75, 0.55];

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function VoiceDialog({
  open,
  tr,
  listening,
  transcript,
  error,
  onSend,
  onCancel,
}: {
  open: boolean;
  tr: (key: string) => string;
  listening: boolean;
  transcript: string;
  error: DictationError | null;
  onSend: () => void;
  onCancel: () => void;
}) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!open) return;
    setSeconds(0);
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent showCloseButton={false} data-testid="voice-dialog">
        <DialogHeader>
          <DialogTitle>{tr("tutor.voiceTitle")}</DialogTitle>
          <DialogDescription>{tr(listening ? "tutor.voiceListening" : "tutor.voiceIdle")}</DialogDescription>
        </DialogHeader>
        {error ? (
          <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            {tr(error === "denied" ? "tutor.voiceDenied" : "tutor.voiceFailed")}
          </p>
        ) : (
          <>
            <div className="flex items-center justify-center gap-3">
              <Mic className={cn("size-5", listening ? "text-destructive" : "text-muted-foreground")} aria-hidden />
              <div className="flex h-10 items-center gap-1" aria-hidden>
                {BARS.map((scale, i) => (
                  <span
                    key={i}
                    data-testid="voice-bar"
                    className={cn(
                      "w-1 origin-center rounded-full bg-primary",
                      listening ? "h-full animate-pulse motion-reduce:animate-none" : "h-1/4",
                    )}
                    style={listening ? { transform: `scaleY(${scale})`, animationDelay: `${i * 90}ms` } : undefined}
                  />
                ))}
              </div>
              <span className="w-10 text-sm tabular-nums text-muted-foreground" data-testid="voice-clock">
                {clock(seconds)}
              </span>
            </div>
            <p
              className="max-h-40 min-h-12 overflow-y-auto break-words rounded-xl bg-muted/50 px-3 py-2.5 text-base"
              data-testid="voice-text"
            >
              {transcript || <span className="text-muted-foreground">{tr("tutor.voiceEmpty")}</span>}
            </p>
          </>
        )}
        <DialogFooter>
          <Button variant="outline" className="h-11" onClick={onCancel}>
            {tr("tutor.voiceCancel")}
          </Button>
          <Button className="h-11" onClick={onSend} disabled={!transcript.trim()}>
            {tr("tutor.voiceSend")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
