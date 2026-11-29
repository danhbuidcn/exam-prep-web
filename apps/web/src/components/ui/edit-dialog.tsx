"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "./button";
import type { EditDialogProps } from "./edit-dialog-impl";

const Impl = dynamic(() => import("./edit-dialog-impl").then((m) => m.EditDialogImpl), { ssr: false });

/** Centre dialog (see edit-dialog-impl.tsx). Its code loads the first time `open` is true; later it stays mounted so it can animate out. */
export function EditDialog(props: EditDialogProps) {
  const [used, setUsed] = useState(props.open);
  if (props.open && !used) setUsed(true);
  return used ? <Impl {...props} /> : null;
}

/** Button row at the bottom of a dialog (mockup `.s2dact`): right-aligned, wraps on narrow screens. */
export function DialogActions({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 flex flex-wrap justify-end gap-2">{children}</div>;
}

/** Yes/no question: message + "keep" button + confirm button (`danger` = red outline, else primary). */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  heading,
  body,
  closeLabel,
  cancelLabel,
  confirmLabel,
  onConfirm,
  danger,
  pending,
  error,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Bold first line of the message (optional). */
  heading?: string;
  body?: React.ReactNode;
  closeLabel: string;
  cancelLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
  danger?: boolean;
  pending?: boolean;
  error?: string;
}) {
  return (
    <EditDialog open={open} onOpenChange={onOpenChange} title={title} closeLabel={closeLabel}>
      {heading && <p className="font-semibold">{heading}</p>}
      {body && <div className="mt-1 text-muted-foreground">{body}</div>}
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      <DialogActions>
        <Button type="button" variant="card" size="form" disabled={pending} onClick={() => onOpenChange(false)}>{cancelLabel}</Button>
        <Button type="button" variant={danger ? "dangerOutline" : "default"} size="form" className={danger ? undefined : "font-bold"} disabled={pending} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </EditDialog>
  );
}
