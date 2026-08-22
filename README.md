# IntervAI Frontend

An interview-focused React interface for the [IntervAI backend](https://github.com/Kumar-Ansuman1/IntervAI). Upload a resume, select the skills you want to practice, answer adaptive technical questions by voice or text, and review a detailed performance debrief.

## The experience

### 1. Prepare your interview

- Upload a PDF resume with drag-and-drop or the file picker.
- Review your extracted name, skills, projects, and experience.
- Choose which technical skills the interview should cover.
- Configure the maximum question count and questions per skill.

### 2. Answer adaptive questions

- See one resume-aware technical question at a time.
- Listen to generated question audio through the existing TTS endpoint.
- Record your answer directly in the browser and review the recording locally.
- Create an editable transcript through the existing STT endpoint.
- Type or edit your response before submitting it.
- Follow the live progress indicator, current skill, answer history, and per-answer analysis.

### 3. Understand your results

- Review an overall score calculated from the actual evaluated responses.
- Compare correctness, completeness, clarity, and practical understanding.
- See skill-by-skill averages, identified strengths, missing concepts, and misconceptions.
- Expand every submitted question to inspect the answer, feedback, and adaptive decision.
- Print the debrief or start another interview without uploading your resume again.

## Tech stack

- React 19 and Vite
- React Router
- Tailwind CSS 4
- Axios
- Lucide React icons
- Browser MediaRecorder API

## Run locally

Install the dependencies:

```bash
npm install
```

Create your local environment file:

```bash
cp .env.example .env
```

On Windows Command Prompt, use:

```bat
copy .env.example .env
```

Set the URL of your separately running FastAPI backend:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

In the separate `IntervAI` backend repository, start FastAPI from the repository root:

```bash
uvicorn backend.app.main:app --reload
```

## Backend changes required for browser support

The existing interview, resume, speech-to-text, and text-to-speech API contracts already match this frontend. However, the current backend needs two small browser-compatibility changes in `backend/app/main.py`:

1. Allow the React development and deployment origins with `CORSMiddleware`.
2. Serve generated question audio from `temp/audio` using `StaticFiles`.

Update the backend application factory to include:

```python
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles


def create_app() -> FastAPI:
    app = FastAPI(title="IntervAI API")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            # Add your deployed frontend URL here.
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    audio_directory = Path("temp/audio")
    audio_directory.mkdir(parents=True, exist_ok=True)
    app.mount("/temp/audio", StaticFiles(directory=audio_directory), name="audio")

    app.include_router(api_router)
    instrument_fastapi(app)
    return app
```

Keep the existing `configure_observability()` call, `api_router` import, observability imports, and final `app = create_app()` assignment already present in that file.

With this mount, a TTS response such as:

```json
{
  "audio_path": "temp/audio/question-1.wav"
}
```

becomes playable at:

```text
http://127.0.0.1:8000/temp/audio/question-1.wav
```

## API integration

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/upload-resume` | Upload a PDF using multipart field `file` |
| `POST` | `/adaptive-interview/start` | Start an interview and receive its first question |
| `POST` | `/adaptive-interview/answer` | Submit an answer and receive analysis plus the next question |
| `POST` | `/adaptive-interview/finish` | Finish the current interview early |
| `GET` | `/adaptive-interview/{interview_id}` | Retrieve backend interview state |
| `POST` | `/text-to-speech` | Generate audio for the current question |
| `POST` | `/speech-to-text` | Transcribe a recording uploaded through multipart field `audio` |

No LLM provider credentials belong in this repository. Keep `GOOGLE_API_KEY`, `GROQ_API_KEY`, model configuration, and Logfire settings in the backend environment only.

## Commands

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

## Deployment notes

- Set `VITE_API_BASE_URL` to your deployed FastAPI URL before building.
- Add the deployed frontend origin to the backend CORS allowlist.
- Configure your static host to rewrite unknown routes to `index.html` so `/interview` and `/results` work on refresh.
- Browser microphone access requires HTTPS in production; `localhost` is allowed for development.
- Interview state is mirrored to `sessionStorage`, but restarting the backend can still invalidate active interview IDs if its workflow storage remains in-memory.
