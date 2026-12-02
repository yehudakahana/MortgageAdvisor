import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { HELP_TEXT } from "@/lib/strings";
import HelpContent from "./HelpContent";

interface HelpSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Help drawer in the main app. Full width on phones, a comfortable reading
// column on desktop; guides open in their own large viewer on top.
export default function HelpSheet({ open, onOpenChange }: HelpSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="end" className="w-[26rem] max-w-full p-0 max-sm:w-full">
        <div className="flex h-full flex-col">
          <div className="border-b px-5 pb-3 pt-5 pe-14">
            <SheetTitle>{HELP_TEXT.title}</SheetTitle>
            <SheetDescription className="mt-0.5">{HELP_TEXT.description}</SheetDescription>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <HelpContent />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
