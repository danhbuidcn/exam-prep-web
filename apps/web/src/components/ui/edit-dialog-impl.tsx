"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

/**
 * Centre dialog with a 3-part header: close/cancel left, title centre, optional "Done" right (mockup `.bsheet`).
 * Phone settings edit one value in it; desktop width is 480px.
 * Loaded on first open by EditDialog (edit-dialog.tsx), so base-ui's dialog stays out of the page's first JS.
 */
export type EditDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  closeLabel: string;
  doneLabel?: string;
  onDone?: () => void;
  doneDisabled?: boolean;
  children: React.ReactNode;
};

export function EditDialogImpl({
  open,
  onOpenChange,
  title,
  closeLabel,
  doneLabel,
  onDone,
  doneDisabled,
  children,
}: EditDialogProps) {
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
