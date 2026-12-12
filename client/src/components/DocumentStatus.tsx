import type { ReactNode } from "react";
import { Loader2, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { DOCUMENTS_TEXT } from "@/lib/strings";
import type { Document, ExtractionStatus } from "../types/client";
import LLMSourceNote from "./LLMSourceNote";

interface Props {
  document: Document;
  status: ExtractionStatus;
  timedOut: boolean;
  reExtracting: boolean;
  onReExtract: () => void;
  children?: ReactNode;
}

// Extraction state under a document as one muted line: a status dot, the
// state, the model, and a retry link when it's needed. Success is the quiet
// default; only problems draw the eye.
export default function DocumentStatus({ document: d, status, timedOut, reExtracting, onReExtract, children }: Props) {
  const failed = status === "error";
  const stuck = status === "pending" && timedOut;

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {status === "pending" && !timedOut ? (
        <span className="flex items-center gap-1.5">
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          {DOCUMENTS_TEXT.extracting}
        </span>
      ) : (
        <span className={cn("flex items-center gap-1.5", failed && "text-destructive")}>
          <span
            aria-hidden="true"
            className={cn("h-1.5 w-1.5 rounded-full", failed ? "bg-destructive" : stuck ? "bg-warning" : "bg-success")}
          />
          {failed ? DOCUMENTS_TEXT.extractionFailed : stuck ? DOCUMENTS_TEXT.extractionStillRunning : DOCUMENTS_TEXT.extractionSucceeded}
        </span>
      )}
      {d.extractedData?.extractedBy && <LLMSourceNote source={d.extractedData.extractedBy} />}
      {children}
      {(failed || stuck) && (
        <button
          type="button"
          onClick={onReExtract}
          disabled={reExtracting}
          className="inline-flex items-center gap-1 rounded px-1 font-medium text-foreground underline-offset-2 hover:underline disabled:opacity-50"
        >
          {reExtracting ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCw className="h-3 w-3" strokeWidth={1.5} />}
          {DOCUMENTS_TEXT.retryExtraction}
        </button>
      )}
    </div>
  );
}
