import { ArrowRight, FileCheck2, FileText, UploadCloud, X } from "lucide-react";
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

    if (
      candidateFile.type !== "application/pdf" &&
      !candidateFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF resumes are currently supported.");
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
    <div className="space-y-5">
      <div
        className={`relative rounded-2xl border border-dashed px-5 py-9 text-center transition sm:px-7 sm:py-11 ${
          dragging
            ? "border-brand bg-brand-soft/75"
            : "border-line bg-canvas/55 hover:border-brand/55 hover:bg-brand-soft/25"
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
          aria-label="Choose resume PDF"
          disabled={loading}
        />

        {file ? (
          <div className="flex flex-col items-center">
            <span className="grid size-15 place-items-center rounded-2xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
              <FileCheck2 size={29} aria-hidden="true" />
            </span>
            <p className="mt-4 max-w-full truncate text-sm font-extrabold text-ink">{file.name}</p>
            <p className="mt-1.5 text-xs text-muted">
              {(file.size / 1024 / 1024).toFixed(2)} MB · Ready to personalize your interview
            </p>
            <button
              type="button"
              onClick={() => setFile(null)}
              className="button-ghost mt-3 min-h-9 px-3 py-1.5 text-xs"
              disabled={loading}
            >
              <X size={14} aria-hidden="true" /> Remove file
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <span className="grid size-15 place-items-center rounded-2xl border border-brand/30 bg-brand-soft text-brand">
              <UploadCloud size={29} aria-hidden="true" />
            </span>
            <p className="mt-5 text-sm font-extrabold text-ink">Drop your resume here</p>
            <p className="mt-1.5 text-xs text-muted">PDF format · Up to 10 MB</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="button-secondary mt-5 min-h-10 text-xs"
              disabled={loading}
            >
              <FileText size={16} aria-hidden="true" /> Choose a PDF
            </button>
          </div>
        )}
      </div>

      {error && <Alert onDismiss={() => setError("")}>{error}</Alert>}

      <LoadingButton
        type="button"
        className="button-primary w-full"
        loading={loading}
        loadingText="Finding your skills…"
        disabled={!file}
        onClick={() => onUpload(file)}
      >
        Analyze my resume <ArrowRight size={17} aria-hidden="true" />
      </LoadingButton>

      {loading && (
        <p className="text-center text-xs leading-5 text-muted">
          Your resume is being analyzed to identify skills, projects, and experience.
        </p>
      )}
    </div>
  );
}
