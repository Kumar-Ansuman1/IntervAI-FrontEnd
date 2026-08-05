import { useCallback, useEffect, useRef, useState } from "react";

function getSupportedMimeType() {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

export default function useAudioRecorder() {
  const [status, setStatus] = useState("idle");
  const [recording, setRecording] = useState(null);
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const urlRef = useRef("");

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const clearRecording = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = "";
    setRecording(null);
    setError("");
    setStatus("idle");
  }, []);

  const startRecording = useCallback(async () => {
    setError("");
    clearRecording();

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError("Audio recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = getSupportedMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const resolvedMimeType = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: resolvedMimeType });
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        setRecording({ blob, url, mimeType: resolvedMimeType });
        setStatus("recorded");
        releaseStream();
      };

      recorder.onerror = () => {
        setError("The browser could not complete the recording.");
        setStatus("idle");
        releaseStream();
      };

      recorder.start();
      setStatus("recording");
    } catch (recordingError) {
      const permissionDenied = recordingError.name === "NotAllowedError" || recordingError.name === "PermissionDeniedError";
      setError(
        permissionDenied
          ? "Microphone access was denied. Allow microphone access in your browser, or type your answer instead."
          : "The microphone could not be started. Check that it is connected and available.",
      );
      setStatus("idle");
      releaseStream();
    }
  }, [clearRecording, releaseStream]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
      setStatus("processing");
    }
  }, []);

  useEffect(
    () => () => {
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      releaseStream();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [releaseStream],
  );

  return { status, recording, error, startRecording, stopRecording, clearRecording };
}
