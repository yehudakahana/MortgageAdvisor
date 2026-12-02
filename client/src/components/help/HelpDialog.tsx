import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { HELP_TEXT } from "@/lib/strings";
import HelpContent from "./HelpContent";

interface HelpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Help on the login page (no header there to host the drawer). Full-screen on
// phones, a centered panel elsewhere.
export default function HelpDialog({ open, onOpenChange }: HelpDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-sm:h-dvh max-sm:max-h-dvh max-sm:rounded-none max-sm:border-0 max-sm:p-5">
        <DialogTitle className="pe-10">{HELP_TEXT.title}</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm">{HELP_TEXT.description}</DialogDescription>
        <div className="-mx-1 mt-5 overflow-y-auto px-1 pb-1">
          <HelpContent />
        </div>
      </DialogContent>
    </Dialog>
  );
}
