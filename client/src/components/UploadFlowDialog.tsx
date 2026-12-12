import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";
import ValidationResultList from "./ValidationResultList";
import type { FlowReport } from "../hooks/useDocumentUpload";
import { COMMON_TEXT, DOCUMENTS_TEXT, UPLOAD_FLOW_TEXT, VALIDATION_TEXT } from "@/lib/strings";

// End-of-flow summary: upload outcome (when files were uploaded) plus the
// document-validation report. Also opens alone for an on-demand document check
// (no uploads). Filenames use <bdi> so Latin names don't scramble in RTL.
export default function UploadFlowDialog({ report, onClose }: { report: FlowReport | null; onClose: () => void }) {
  if (!report) return null;
  const validationOnly = report.uploads.length === 0;
  const failedUploads = report.uploads.filter((u) => !u.ok);

  const title = validationOnly
    ? UPLOAD_FLOW_TEXT.validationOnlyTitle
    : failedUploads.length === 0
      ? UPLOAD_FLOW_TEXT.doneTitle
      : UPLOAD_FLOW_TEXT.uploadsFailedTitle;
  const subtitle = validationOnly
    ? UPLOAD_FLOW_TEXT.validationOnlySubtitle
    : DOCUMENTS_TEXT.uploadSummarySubtitle(report.uploads.length - failedUploads.length, report.uploads.length);

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="mt-1 text-sm">{subtitle}</DialogDescription>

        <div className="mt-5 max-h-[60vh] space-y-5 overflow-y-auto">
          {failedUploads.length > 0 && (
            <ul className="space-y-2">
              {failedUploads.map((u, i) => (
                <li key={i} className="min-w-0">
                  <div className="flex items-center gap-2 text-sm">
                    <XCircle className="h-4 w-4 shrink-0 text-destructive" strokeWidth={1.5} aria-hidden="true" />
                    <bdi className="truncate">{u.filename}</bdi>
                  </div>
                  {u.reason && <p className="ms-6 text-sm text-destructive">{u.reason}</p>}
                </li>
              ))}
            </ul>
          )}

          <section className="space-y-2">
            {!validationOnly && <h3 className="text-sm font-medium">{UPLOAD_FLOW_TEXT.reportHeading}</h3>}
            {report.validationError ? (
              <p className="text-sm text-destructive">{UPLOAD_FLOW_TEXT.validationError}</p>
            ) : report.validation?.skipped ?? true ? (
              <p className="text-sm text-muted-foreground">{UPLOAD_FLOW_TEXT.noRules}</p>
            ) : (
              <>
                <p className="text-xs text-muted-foreground">{VALIDATION_TEXT.disclaimer}</p>
                <ValidationResultList results={report.validation?.results ?? []} />
              </>
            )}
          </section>
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>{COMMON_TEXT.close}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
