import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
export const API_BASE_URL = rawBaseUrl.replace(/\/$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: "application/json" },
});

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).filter(Boolean).join(". ") || fallback;
  }

  if (typeof detail === "string") return detail;
  if (error.code === "ECONNABORTED") return "The request took too long. Please try again.";
  if (!error.response) return "Could not reach the IntervAI API. Confirm that the backend is running.";

  return fallback;
}

async function request(operation, fallback) {
  try {
    const response = await operation();
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, fallback), { cause: error });
  }
}

export function uploadResume(file) {
  const formData = new FormData();
  formData.append("file", file);

  return request(
    () => api.post("/upload-resume", formData, { timeout: 60_000 }),
    "The résumé could not be processed.",
  );
}

export function startInterview(payload) {
  return request(
    () => api.post("/adaptive-interview/start", payload, { timeout: 90_000 }),
    "The adaptive interview could not be started.",
  );
}

export function submitAnswer(interviewId, candidateAnswer) {
  return request(
    () =>
      api.post(
        "/adaptive-interview/answer",
        { interview_id: interviewId, candidate_answer: candidateAnswer },
        { timeout: 120_000 },
      ),
    "The answer could not be evaluated.",
  );
}

export function finishInterview(interviewId) {
  return request(
    () => api.post("/adaptive-interview/finish", { interview_id: interviewId }, { timeout: 30_000 }),
    "The interview could not be finished.",
  );
}

export function getInterview(interviewId) {
  return request(
    () => api.get(`/adaptive-interview/${interviewId}`, { timeout: 30_000 }),
    "The current interview state could not be loaded.",
  );
}

export function createQuestionAudio(text, filename) {
  return request(
    () => api.post("/text-to-speech", { text, filename }, { timeout: 90_000 }),
    "Question audio could not be generated.",
  );
}

export function transcribeAudio(blob, filename) {
  const formData = new FormData();
  formData.append("audio", blob, filename);

  return request(
    () => api.post("/speech-to-text", formData, { timeout: 120_000 }),
    "The recording could not be transcribed.",
  );
}

export function resolveAudioUrl(audioPath) {
  if (!audioPath) return "";
  if (/^https?:\/\//i.test(audioPath)) return audioPath;

  const normalizedPath = audioPath.replace(/\\/g, "/").replace(/^\.\//, "");
  return `${API_BASE_URL}/${normalizedPath.replace(/^\//, "")}`;
}
