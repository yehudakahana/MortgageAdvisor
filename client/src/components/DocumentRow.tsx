import { useState } from "react";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Loader2, Info, Trash2, Eye, Download, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { DOCUMENTS_TEXT } from "@/lib/strings";
import { useDocumentFile } from "../hooks/useDocumentFile";
import { DOC_TYPE_DOT, DOC_TYPE_LABELS, formatUploadDate, getExtractionStatus, canPreviewInline } from "../types/client";
import type { Document } from "../types/client";
import DocumentSummary from "./DocumentSummary";
import DocumentStatus from "./DocumentStatus";

interface Props {
  clientId: string;
  document: Document;
  timedOut: boolean;
  onReExtract: (docId: string) => void;
  reExtracting: boolean;
  onDeleteDocument: (docId: string) => void;
  deleting: boolean;
}

// Shared icon action: 32px hit target, one icon size and stroke, tooltip label.
function IconAction({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button" aria-label={label} disabled={disabled} onClick={onClick}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors disabled:opacity-40 max-md:h-10 max-md:w-10",
            danger ? "hover:bg-destructive/10 hover:text-destructive" : "hover:bg-accent hover:text-foreground"
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

// One document: name, type (as a colored dot), date, actions, and its
// extraction status underneath.
export default function DocumentRow({ clientId, document: d, timedOut, onReExtract, reExtracting, onDeleteDocument, deleting }: Props) {
  const [showSummary, setShowSummary] = useState(false);
  const { loading, open, download } = useDocumentFile(clientId, d.id);
  const status = getExtractionStatus(d);
  const busy = loading !== null;
  const typeLabel = DOC_TYPE_LABELS[d.type] ?? d.type;
  const icon = "h-4 w-4";

  return (
    <li className="py-2.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <bdi className="block truncate text-sm">{d.filename}</bdi>
          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", DOC_TYPE_DOT[d.type] ?? DOC_TYPE_DOT.other)} />
            {typeLabel}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatUploadDate(d.uploadedAt)}</span>
          </span>
        </div>
        <div className="flex shrink-0 items-center">
          <IconAction label={DOCUMENTS_TEXT.aiSummary} disabled={status !== "success"} onClick={() => setShowSummary(true)}>
            <Sparkles className={icon} strokeWidth={1.5} />
          </IconAction>
          {canPreviewInline(d) && (
            <IconAction label={DOCUMENTS_TEXT.view} disabled={busy} onClick={open}>
              {loading === "view" ? <Loader2 className={cn(icon, "animate-spin")} /> : <Eye className={icon} strokeWidth={1.5} />}
            </IconAction>
          )}
          <IconAction label={DOCUMENTS_TEXT.download} disabled={busy} onClick={download}>
            {loading === "download" ? <Loader2 className={cn(icon, "animate-spin")} /> : <Download className={icon} strokeWidth={1.5} />}
          </IconAction>
          <IconAction label={DOCUMENTS_TEXT.deleteDocument} disabled={deleting} danger onClick={() => onDeleteDocument(d.id)}>
            {deleting ? <Loader2 className={cn(icon, "animate-spin")} /> : <Trash2 className={icon} strokeWidth={1.5} />}
          </IconAction>
        </div>
      </div>

      <DocumentStatus document={d} status={status} timedOut={timedOut} reExtracting={reExtracting} onReExtract={() => onReExtract(d.id)}>
        {d.extractedData?.error && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" aria-label={DOCUMENTS_TEXT.showErrorMessage} className="text-muted-foreground hover:text-foreground">
                <Info className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </TooltipTrigger>
            <TooltipContent dir="ltr" className="max-w-xs break-words text-left">{d.extractedData.error}</TooltipContent>
          </Tooltip>
        )}
      </DocumentStatus>

      <Dialog open={showSummary} onOpenChange={setShowSummary}>
        <DialogContent>
          <DialogTitle className="truncate pe-8"><bdi>{d.filename}</bdi></DialogTitle>
          <DialogDescription>{DOCUMENTS_TEXT.aiSummary} · {typeLabel}</DialogDescription>
          <div className="mt-4 overflow-y-auto">
            <DocumentSummary doc={d} />
          </div>
        </DialogContent>
      </Dialog>
    </li>
  );
}
