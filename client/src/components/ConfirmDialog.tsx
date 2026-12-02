import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { COMMON_TEXT } from "@/lib/strings";

interface ConfirmDialogProps {
  open: boolean;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// Destructive-action confirmation, on Radix Dialog so it gets a real focus
// trap, focus return to the trigger, scroll lock and Esc handling (the old
// hand-rolled overlay let Tab escape behind it). role="alertdialog" and the
// safe choice (cancel) focused first.
export default function ConfirmDialog({
  open,
  message,
  confirmLabel = COMMON_TEXT.delete,
  cancelLabel = COMMON_TEXT.cancel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onCancel()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <DialogPrimitive.Content
          role="alertdialog"
          aria-describedby={undefined}
          className="fixed inset-x-0 top-1/2 z-50 mx-auto w-[calc(100%-2rem)] max-w-sm -translate-y-1/2 rounded-2xl border bg-card p-5 shadow-xl focus:outline-none"
        >
          <DialogPrimitive.Title className="text-[15px] leading-relaxed">{message}</DialogPrimitive.Title>
          <div className="mt-5 flex justify-end gap-2">
            <DialogPrimitive.Close asChild>
              <Button size="sm" variant="ghost" autoFocus>
                {cancelLabel}
              </Button>
            </DialogPrimitive.Close>
            <Button size="sm" variant="destructive" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
