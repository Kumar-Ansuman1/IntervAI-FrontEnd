import { FileCheck2, FileText, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";

import Alert from "../common/Alert";
import LoadingButton from "../common/LoadingButton";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function ResumeUploader({ onUpload, loading }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const validateAndSetFile = (candidateFile) => {
    setError("");

    if (!candidateFile) return;
    if (candidateFile.type !== "application/pdf" && !candidateFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF résumés are currently supported.");
      return;
    }
    if (candidateFile.size === 0) {
      setError("The selected PDF is empty.");
      return;
    }
    if (candidateFile.size > MAX_FILE_SIZE) {
      setError("Please select a PDF smaller than 10 MB.");
      return;
    }

    setFile(candidateFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    validateAndSetFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="space-y-4">
      <div
        className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition sm:p-8 ${
          dragging ? "border-brand bg-brand-soft/70" : "border-line bg-canvas/60 hover:border-brand/50"
        }`}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(event) => validateAndSetFile(event.target.files?.[0])}
          aria-label="Choose résumé PDF"
          disabled={loading}
        />

        {file ? (
          <div className="flex flex-col items-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
              <FileCheck2 size={27} aria-hidden="true" />
            </span>
            <p className="mt-4 max-w-full truncate font-extrabold text-ink">{file.name}</p>
            <p className="mt-1 text-sm text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB · PDF ready to process</p>
            <button
              type="button"
              onClick={() => setFile(null)}
              className="button-ghost mt-3 min-h-9 px-3 py-1.5 text-sm"
              disabled={loading}
            >
              <X size={15} aria-hidden="true" /> Remove
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
              <UploadCloud size={28} aria-hidden="true" />
            </span>
            <p className="mt-4 font-extrabold text-ink">Drop your résumé here</p>
            <p className="mt-1 text-sm text-muted">or choose a PDF up to 10 MB</p>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="button-secondary mt-4" disabled={loading}>
              <FileText size={17} aria-hidden="true" /> Browse files
            </button>
          </div>
        )}
      </div>

      {error && <Alert onDismiss={() => setError("")}>{error}</Alert>}

      <LoadingButton
        type="button"
        className="button-primary w-full"
        loading={loading}
        loadingText="Extracting profile…"
        disabled={!file}
        onClick={() => onUpload(file)}
      >
        Extract candidate profile
      </LoadingButton>

      {loading && <p className="text-center text-xs leading-5 text-muted">This can take up to a minute while the résumé is securely analyzed.</p>}
    </div>
  );
}
