"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Button } from "./button";

/**
 * Centre dialog with a 3-part header: close/cancel left, title centre, optional "Done" right (mockup `.bsheet`).
 * Phone settings edit one value in it; desktop width is 480px.
 */
export function EditDialog({
  open,
  onOpenChange,
  title,
  closeLabel,
  doneLabel,
  onDone,
  doneDisabled,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  closeLabel: string;
  doneLabel?: string;
  onDone?: () => void;
  doneDisabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/45" />
        <DialogPrimitive.Popup className="fixed left-4 right-4 top-1/2 z-50 flex max-h-[80%] -translate-y-1/2 flex-col rounded-3xl bg-card text-card-foreground shadow-[0_16px_48px_rgba(0,0,0,.24)] outline-none md:left-1/2 md:right-auto md:w-[480px] md:-translate-x-1/2">
          <div className="grid flex-none grid-cols-[1fr_auto_1fr] items-center border-b px-2 pb-1 pt-2">
            <DialogPrimitive.Close className="min-h-11 justify-self-start rounded-lg px-3 text-muted-foreground hover:bg-muted">{closeLabel}</DialogPrimitive.Close>
            <DialogPrimitive.Title className="text-center text-base font-bold">{title}</DialogPrimitive.Title>
            {doneLabel ? (
              <button type="button" disabled={doneDisabled} onClick={onDone} className="min-h-11 justify-self-end rounded-lg px-3 font-bold text-primary-text hover:bg-muted disabled:opacity-50">
                {doneLabel}
              </button>
            ) : <span />}
          </div>
          <div className="overflow-auto px-4 pb-5 pt-3">{children}</div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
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
