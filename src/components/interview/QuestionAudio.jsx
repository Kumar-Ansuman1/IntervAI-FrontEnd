import { Headphones, LoaderCircle, RefreshCw, Volume2 } from "lucide-react";
import { useRef, useState } from "react";

import { createQuestionAudio, resolveAudioUrl } from "../../services/api";
import Alert from "../common/Alert";

export default function QuestionAudio({ question, questionNumber, disabled }) {
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const audioRef = useRef(null);

  const generateAudio = async () => {
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const data = await createQuestionAudio(question, `question-${questionNumber}.wav`);
      const resolvedUrl = resolveAudioUrl(data.audio_path);

      if (!resolvedUrl) {
        throw new Error("The API did not return an audio location.");
      }

      setAudioUrl(resolvedUrl);
      window.setTimeout(() => audioRef.current?.play().catch(() => {}), 0);
    } catch (audioError) {
      setError(audioError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 border-t border-line/70 pt-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted">
          <Headphones size={16} className="text-accent" aria-hidden="true" />
          Prefer hearing the question?
        </div>

        {!audioUrl ? (
          <button
            type="button"
            onClick={generateAudio}
            className="button-secondary min-h-10 px-3.5 py-2 text-xs"
            disabled={disabled || loading}
          >
            {loading ? (
              <LoaderCircle className="animate-spin" size={16} aria-hidden="true" />
            ) : (
              <Volume2 size={16} aria-hidden="true" />
            )}
            {loading ? "Creating audio…" : "Play question"}
          </button>
        ) : (
          <button
            type="button"
            onClick={generateAudio}
            className="button-ghost min-h-10 px-3.5 py-2 text-xs"
            disabled={disabled || loading}
          >
            <RefreshCw className={loading ? "animate-spin" : ""} size={15} aria-hidden="true" />
            Generate again
          </button>
        )}
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          className="mt-4 h-11 w-full"
          controls
          src={audioUrl}
          onError={() =>
            setError(
              "The generated audio is unavailable. Your backend must expose its temp/audio directory over HTTP.",
            )
          }
        >
          Your browser does not support audio playback.
        </audio>
      )}

      {error && (
        <div className="mt-4">
          <Alert onDismiss={() => setError("")}>{error}</Alert>
        </div>
      )}
    </div>
  );
}
