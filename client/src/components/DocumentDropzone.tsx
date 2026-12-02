import { useState } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { DOCUMENTS_TEXT } from "@/lib/strings";
import { UPLOAD_ACCEPT } from "@/lib/uploadFlow";
import { DOC_TYPE_LABELS } from "../types/client";
import type { useDocumentUpload } from "../hooks/useDocumentUpload";

// Document type + one target that takes a click (file picker, camera on
// phones) or a drag-and-drop of several files at once.
export default function DocumentDropzone({ upload }: { upload: ReturnType<typeof useDocumentUpload> }) {
  const [dragging, setDragging] = useState(false);
  const { isUploading, uploadProgress } = upload;

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (isUploading) return;
    void upload.handleFiles(Array.from(e.dataTransfer.files));
  }

  const label = uploadProgress
    ? uploadProgress.total > 1
      ? DOCUMENTS_TEXT.uploadingProgress(uploadProgress.current, uploadProgress.total)
      : DOCUMENTS_TEXT.uploading
    : dragging
      ? DOCUMENTS_TEXT.dropHere
      : DOCUMENTS_TEXT.choosePdf;

  return (
    <div className="space-y-2" data-tour="dropzone">
      <h3 className="text-xs font-medium text-muted-foreground">{DOCUMENTS_TEXT.uploadTitle}</h3>
      <Select value={upload.uploadType} onValueChange={upload.setUploadType}>
        <SelectTrigger aria-label={DOCUMENTS_TEXT.uploadTitle} className="h-9 w-full text-sm max-md:h-11">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(DOC_TYPE_LABELS).map(([value, typeLabel]) => (
            <SelectItem key={value} value={value}>{typeLabel}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={(e) => {
          // dragleave also fires when moving onto a child (icon, text); only
          // reset when the pointer really leaves the drop zone.
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-5 text-center transition-colors focus-within:ring-2 focus-within:ring-ring",
          dragging ? "border-brand bg-brand-soft" : "hover:border-foreground/30 hover:bg-accent/50",
          isUploading && "pointer-events-none opacity-60"
        )}
      >
        {isUploading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : (
          <FileUp className={cn("h-5 w-5", dragging ? "text-brand" : "text-muted-foreground")} strokeWidth={1.5} />
        )}
        <span className="text-sm text-muted-foreground" aria-live="polite">{label}</span>
        <input
          type="file"
          accept={UPLOAD_ACCEPT}
          multiple
          ref={upload.fileInputRef}
          className="sr-only"
          onChange={upload.handleFileSelect}
          disabled={isUploading}
        />
      </label>
    </div>
  );
}
