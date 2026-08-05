import { LoaderCircle, Mic, RotateCcw, Square, WandSparkles } from "lucide-react";
import { useState } from "react";

import useAudioRecorder from "../../hooks/useAudioRecorder";
import { transcribeAudio } from "../../services/api";
import Alert from "../common/Alert";

const extensionByMime = {
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
};

function getExtension(mimeType) {
  const baseMime = mimeType.split(";")[0];
  return extensionByMime[baseMime] || "webm";
}

export default function AudioRecorder({ questionNumber, onTranscript, disabled }) {
  const { status, recording, error: recorderError, startRecording, stopRecording, clearRecording } = useAudioRecorder();
  const [transcribing, setTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState("");

  const handleTranscription = async () => {
    if (!recording?.blob || transcribing) return;
    setTranscriptionError("");
    setTranscribing(true);

    try {
      const extension = getExtension(recording.mimeType);
      const data = await transcribeAudio(recording.blob, `answer-question-${questionNumber}.${extension}`);
      const transcript = data.transcript?.trim();

      if (!transcript) throw new Error("The speech service returned an empty transcript. Please record again or type your answer.");
      onTranscript(transcript);
    } catch (transcriptionFailure) {
      setTranscriptionError(transcriptionFailure.message);
    } finally {
      setTranscribing(false);
    }
  };

  return (
    <section className="rounded-2xl border border-line bg-canvas/70 p-4 sm:p-5" aria-labelledby="record-answer-heading">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 id="record-answer-heading" className="font-extrabold text-ink">Record your answer</h3>
          <p className="mt-1 text-sm leading-5 text-muted">Record, review, then convert your response into editable text.</p>
        </div>
        {status === "recording" && (
          <span className="flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
            <span className="size-2 animate-pulse rounded-full bg-red-500" /> Recording
          </span>
        )}
      </div>

      {(recorderError || transcriptionError) && (
        <div className="mb-4">
          <Alert>{recorderError || transcriptionError}</Alert>
        </div>
      )}

      {recording && (
        <audio className="mb-4 w-full" controls src={recording.url}>
          Your browser does not support audio playback.
        </audio>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {status !== "recording" ? (
          <button type="button" onClick={startRecording} className="button-secondary" disabled={disabled || transcribing}>
            <Mic size={17} aria-hidden="true" />
            {recording ? "Record again" : "Start recording"}
          </button>
        ) : (
          <button type="button" onClick={stopRecording} className="button-danger" disabled={disabled}>
            <Square size={15} fill="currentColor" aria-hidden="true" /> Stop recording
          </button>
        )}

        {status === "processing" && (
          <span className="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-muted">
            <LoaderCircle className="animate-spin" size={17} aria-hidden="true" /> Preparing recording…
          </span>
        )}

        {recording && (
          <>
            <button type="button" onClick={handleTranscription} className="button-primary" disabled={disabled || transcribing}>
              {transcribing ? <LoaderCircle className="animate-spin" size={17} aria-hidden="true" /> : <WandSparkles size={17} aria-hidden="true" />}
              {transcribing ? "Transcribing…" : "Transcribe recording"}
            </button>
            <button type="button" onClick={clearRecording} className="button-ghost" disabled={disabled || transcribing}>
              <RotateCcw size={16} aria-hidden="true" /> Clear
            </button>
          </>
        )}
      </div>
    </section>
  );
}
