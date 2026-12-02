import { Loader2, Pencil, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DOCUMENTS_TEXT, VALIDATION_TEXT } from "@/lib/strings";
import type { Document } from "../types/client";
import type { useDocumentUpload } from "../hooks/useDocumentUpload";
import DocumentRow from "./DocumentRow";
import DocumentDropzone from "./DocumentDropzone";
import UploadFlowStatus from "./UploadFlowStatus";
import UploadFlowDialog from "./UploadFlowDialog";

type UploadState = ReturnType<typeof useDocumentUpload>;

interface Props {
  clientId: string;
  documents: Document[];
  upload: UploadState;
  onDeleteDocument: (docId: string) => void;
  deletingDocId: string | null;
  onEdit: () => void;
}

// The open client's workspace inside the sidebar: two quiet actions (check the
// documents against the rules, edit details), the document list, and one
// drop zone for new files.
export default function ClientDocuments({ clientId, documents, upload, onDeleteDocument, deletingDocId, onEdit }: Props) {
  const flowBusy = upload.flowStage !== "idle" && upload.flowStage !== "done";
  const canValidate = documents.some((d) => d.extractedData && !d.extractedData.error);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="mb-2 ms-3 space-y-4 border-s px-3 pb-3 pt-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" className="h-8 max-md:h-10" onClick={() => void upload.runValidation()} disabled={!canValidate || flowBusy}>
            {upload.flowStage === "validating" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />}
            {VALIDATION_TEXT.run}
          </Button>
          <Button size="sm" variant="ghost" className="h-8 text-muted-foreground hover:text-foreground max-md:h-10" onClick={onEdit}>
            <Pencil className="h-4 w-4" strokeWidth={1.5} />
            {DOCUMENTS_TEXT.editClient}
          </Button>
        </div>

        <section aria-label={DOCUMENTS_TEXT.title} className="space-y-1">
          <h3 className="text-xs font-medium text-muted-foreground">{DOCUMENTS_TEXT.title}</h3>
          {documents.length === 0 ? (
            <p className="py-1 text-sm text-muted-foreground">{DOCUMENTS_TEXT.empty}</p>
          ) : (
            <ul className="divide-y">
              {documents.map((d) => (
                <DocumentRow
                  key={d.id}
                  clientId={clientId}
                  document={d}
                  timedOut={upload.timedOutDocIds.includes(d.id)}
                  onReExtract={upload.handleReExtract}
                  reExtracting={upload.reExtractingId === d.id}
                  onDeleteDocument={onDeleteDocument}
                  deleting={deletingDocId === d.id}
                />
              ))}
            </ul>
          )}
        </section>

        <DocumentDropzone upload={upload} />
        <UploadFlowStatus stage={upload.flowStage} />
        <UploadFlowDialog report={upload.flowReport} onClose={upload.closeReport} />
      </div>
    </TooltipProvider>
  );
}
