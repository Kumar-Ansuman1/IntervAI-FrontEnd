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

const waveform = [32, 54, 25, 74, 40, 86, 58, 98, 68, 82, 46, 72, 30, 58, 38];

function getExtension(mimeType) {
  const baseMime = mimeType.split(";")[0];
  return extensionByMime[baseMime] || "webm";
}

export default function AudioRecorder({ questionNumber, onTranscript, disabled }) {
  const {
    status,
    recording,
    error: recorderError,
    startRecording,
    stopRecording,
    clearRecording,
  } = useAudioRecorder();
  const [transcribing, setTranscribing] = useState(false);
  const [transcribed, setTranscribed] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState("");

  const handleTranscription = async () => {
    if (!recording?.blob || transcribing) return;

    setTranscriptionError("");
    setTranscribing(true);

    try {
      const extension = getExtension(recording.mimeType);
      const data = await transcribeAudio(
        recording.blob,
        `answer-question-${questionNumber}.${extension}`,
      );
      const transcript = data.transcript?.trim();

      if (!transcript) {
        throw new Error("The speech service returned an empty transcript. Record again or type your answer.");
      }

      onTranscript(transcript);
      setTranscribed(true);
    } catch (transcriptionFailure) {
      setTranscriptionError(transcriptionFailure.message);
    } finally {
      setTranscribing(false);
    }
  };

  const handleStart = async () => {
    setTranscribed(false);
    setTranscriptionError("");
    await startRecording();
  };

  const handleClear = () => {
    setTranscribed(false);
    setTranscriptionError("");
    clearRecording();
  };

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="record-answer-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow mb-2">Your voice, your pace</p>
          <h3 id="record-answer-heading" className="text-lg font-black tracking-tight text-ink">
            Record your answer
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-muted">
            Speak naturally, review your recording, then turn it into editable text.
          </p>
        </div>

        {status === "recording" && (
          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200">
            <span className="size-2 animate-pulse rounded-full bg-red-400" /> Recording live
          </span>
        )}
      </div>

      {(recorderError || transcriptionError) && (
        <div className="mt-4">
          <Alert>{recorderError || transcriptionError}</Alert>
        </div>
      )}

      {status === "recording" && (
        <div className="mt-5 flex h-16 items-center justify-center gap-2 rounded-2xl border border-brand/20 bg-canvas/60" aria-label="Recording in progress">
          {waveform.map((height, index) => (
            <span
              key={`${height}-${index}`}
              className="wave-bar"
              style={{ height: `${height}%`, animationDelay: `${index * 47}ms` }}
              aria-hidden="true"
            />
          ))}
        </div>
      )}

      {recording && (
        <div className="mt-5 rounded-2xl border border-line bg-canvas/55 p-3">
          <p className="mb-2 px-1 text-xs font-semibold text-muted">Your recording stays local until you transcribe it.</p>
          <audio className="h-11 w-full" controls src={recording.url}>
            Your browser does not support audio playback.
          </audio>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {status !== "recording" ? (
          <button
            type="button"
            onClick={handleStart}
            className="button-secondary"
            disabled={disabled || transcribing}
          >
            <Mic size={17} className="text-accent" aria-hidden="true" />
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
            <button
              type="button"
              onClick={handleTranscription}
              className="button-primary"
              disabled={disabled || transcribing}
            >
              {transcribing ? (
                <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
              ) : (
                <WandSparkles size={17} aria-hidden="true" />
              )}
              {transcribing ? "Creating transcript…" : transcribed ? "Transcribe again" : "Create transcript"}
            </button>

            <button type="button" onClick={handleClear} className="button-ghost" disabled={disabled || transcribing}>
              <RotateCcw size={16} aria-hidden="true" /> Clear
            </button>
          </>
        )}
      </div>

      {transcribed && !transcriptionError && (
        <p className="mt-4 text-xs font-semibold text-emerald-300">
          Transcript added below. Review or edit it before submitting.
        </p>
      )}
    </section>
  );
}
