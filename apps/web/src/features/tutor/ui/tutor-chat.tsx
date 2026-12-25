"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { useDictation } from "../model/use-dictation";
import { useTutorChat } from "../model/use-tutor-chat";
import { useTutorFlags } from "../model/use-tutor-flags";
import { MAX_CHARS, TutorComposer } from "./tutor-composer";
import { TutorHeader } from "./tutor-header";
import { TutorLog } from "./tutor-log";
import { VoiceDialog } from "./voice-dialog";

export type TutorChatProps = {
  locale: Locale;
  program: "ielts" | "toeic";
  userId: string;
  name: string | null;
  targetBand: string | null;
  daysLeft: number | null;
  panelActions?: React.ReactNode;
};

export function TutorChat({ locale, program, userId, name, targetBand, daysLeft, panelActions }: TutorChatProps) {
  const panel = panelActions != null;
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const chat = useTutorChat(`s6.tutor.v1.${userId}`);
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [up, setUp] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const stick = useRef(true);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const dictation = useDictation(locale === "vi" ? "vi-VN" : "en-US");

  const { messages, busy, noai } = chat;
  const lastMessage = messages[messages.length - 1];
  const waiting = busy && lastMessage?.role === "model" && lastMessage.text === "";
  const { wide, toggleWide } = useTutorFlags();

  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stick.current = near;
    setUp(!near);
  };
  const toLatest = () => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };
  const fillDraft = (text: string) => {
    setDraft(text);
    input.current?.focus();
  };
  const openMic = () => {
    setVoiceOpen(true);
    dictation.start();
  };
  const closeMic = () => {
    dictation.stop();
    setVoiceOpen(false);
  };
  const sendVoice = () => {
    const spoken = dictation.transcript.trim().slice(0, MAX_CHARS);
    closeMic();
    if (!spoken || busy) return;
    stick.current = true;
    chat.send(spoken);
  };
  const submit = () => {
    if (!draft.trim() || busy) return;
    stick.current = true;
    chat.send(draft);
    setDraft("");
  };

  const goal = targetBand === null ? tr("tutor.goalNone") : tr("tutor.goal", { band: targetBand });
  const emptyGoal =
    targetBand === null
      ? null
      : daysLeft === null
        ? tr("tutor.emptyGoalNoDays", { band: targetBand })
        : tr("tutor.emptyGoal", { band: targetBand, days: daysLeft });

  return (
    <section
      data-testid="tutor-chat"
      data-wide={wide}
      data-variant={panel ? "panel" : "page"}
      className={cn(
        "flex w-full flex-col overflow-hidden bg-card",
        panel
          ? "h-full"
          : cn(
              "mx-auto h-[calc(100dvh-15rem)] min-h-[26rem] rounded-xl ring-1 ring-foreground/10 lg:h-[calc(100dvh-11rem)]",
              !wide && "max-w-[880px]",
            ),
      )}
    >
      <TutorHeader
        tr={tr}
        goal={goal}
        panel={panel}
        wide={wide}
        canClear={messages.length > 0}
        panelActions={panelActions}
        toggleWide={toggleWide}
        onClear={() => setConfirmClear(true)}
      />
      <TutorLog
        tr={tr}
        locale={locale}
        program={program}
        name={name}
        emptyGoal={emptyGoal}
        messages={messages}
        busy={busy}
        waiting={waiting}
        scroller={scroller}
        onScroll={onScroll}
        fillDraft={fillDraft}
        onResend={chat.resend}
        onRate={chat.rate}
        onDelete={chat.remove}
      />
      <TutorComposer
        tr={tr}
        input={input}
        draft={draft}
        setDraft={setDraft}
        up={up}
        toLatest={toLatest}
        noai={noai}
        busy={busy}
        dictation={dictation}
        openMic={openMic}
        submit={submit}
        onStop={chat.stop}
      />
      <VoiceDialog
        open={voiceOpen}
        tr={tr}
        listening={dictation.listening}
        transcript={dictation.transcript}
        error={dictation.error}
        onSend={sendVoice}
        onCancel={closeMic}
      />
      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tr("tutor.clearTitle")}</DialogTitle>
            <DialogDescription>{tr("tutor.clearBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>
              {tr("tutor.clearKeep")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                chat.clear();
                setConfirmClear(false);
              }}
            >
              {tr("tutor.clear")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
