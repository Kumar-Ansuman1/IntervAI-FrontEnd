import {
  ArrowRight,
  AudioLines,
  BrainCircuit,
  Gauge,
  LockKeyhole,
  Mic2,
  SlidersHorizontal,
  Sparkles,
  Target,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Alert from "../components/common/Alert";
import LoadingButton from "../components/common/LoadingButton";
import ProfileReview from "../components/setup/ProfileReview";
import ResumeUploader from "../components/setup/ResumeUploader";
import { useInterview } from "../context/InterviewContext";
import { startInterview, uploadResume } from "../services/api";

const features = [
  {
    icon: BrainCircuit,
    title: "Questions that adapt",
    description: "Each answer shapes the next question, topic, and difficulty.",
  },
  {
    icon: Mic2,
    title: "Speak naturally",
    description: "Listen to the question, record a response, and edit its transcript.",
  },
  {
    icon: Gauge,
    title: "Feedback you can use",
    description: "See correctness, clarity, completeness, and practical understanding.",
  },
];

const sampleWave = [22, 38, 18, 52, 34, 60, 28, 72, 48, 82, 58, 70, 32, 55, 24, 40, 20];

export default function SetupPage() {
  const navigate = useNavigate();
  const interview = useInterview();
  const [uploading, setUploading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (file) => {
    setError("");
    setUploading(true);

    try {
      const resumeData = await uploadResume(file);
      interview.setResumeProfile(resumeData);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
    }
  };

  const handleStart = async () => {
    const candidateName = interview.candidateName.trim();
    setError("");

    if (!candidateName) {
      setError("Enter the candidate name before starting the interview.");
      return;
    }

    if (!interview.selectedSkills.length) {
      setError("Select at least one technical skill to evaluate.");
      return;
    }

    setStarting(true);

    try {
      const result = await startInterview({
        candidate_name: candidateName,
        skills: interview.selectedSkills,
        maximum_questions: Number(interview.maximumQuestions),
        maximum_questions_per_skill: Number(interview.maximumQuestionsPerSkill),
      });

      interview.updateState({ candidateName });
      interview.beginInterview(result);
      navigate(result.interview_finished ? "/results" : "/interview");
    } catch (startError) {
      setError(startError.message);
    } finally {
      setStarting(false);
    }
  };

  const activeInterview = interview.interviewStarted && !interview.interviewFinished;
  const completedInterview = interview.interviewStarted && interview.interviewFinished;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-18 lg:px-8 lg:pt-22">
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_0.94fr] lg:gap-16">
        <section className="animate-rise lg:sticky lg:top-28" aria-labelledby="welcome-heading">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-brand/25 bg-brand-soft/70 px-3.5 py-2 text-xs font-bold text-brand-dark">
            <Sparkles size={15} className="text-accent" aria-hidden="true" />
            Resume-aware · Voice-enabled · Adaptive
          </div>

          <h1 id="welcome-heading" className="mt-7 max-w-xl text-5xl font-black leading-[1.04] tracking-[-0.075em] text-ink sm:text-6xl xl:text-7xl">
            Your next interview,
            <span className="gradient-text mt-1 block">less intimidating.</span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-8 text-muted sm:text-lg">
            Upload your resume, speak through real technical questions, and understand
            exactly where your answers can improve.
          </p>

          <div className="mt-9 grid gap-4">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-4">
                <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-surface text-brand">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-ink">{title}</h2>
                  <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="panel panel-glow mt-10 hidden max-w-lg p-5 sm:block">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-muted">
                <AudioLines size={16} className="text-accent" aria-hidden="true" />
                A glimpse of your interview
              </div>
              <span className="rounded-full border border-line px-2.5 py-1 text-[0.68rem] font-semibold text-muted">
                Sample question
              </span>
            </div>
            <p className="mt-4 text-sm font-semibold leading-6 text-ink">
              How would you decide whether retrieval-augmented generation is the right
              approach for an AI application?
            </p>
            <div className="mt-4 flex h-11 items-center gap-1.5" aria-hidden="true">
              {sampleWave.map((height, index) => (
                <span
                  key={`${height}-${index}`}
                  className="wave-bar"
                  style={{ height: `${height}%`, animationDelay: `${index * 55}ms` }}
                />
              ))}
              <span className="ml-3 text-xs font-semibold text-muted">Listen. Think. Respond.</span>
            </div>
          </div>
        </section>

        <div className="animate-rise space-y-5" style={{ animationDelay: "90ms" }}>
          {(activeInterview || completedInterview) && (
            <Alert variant="info">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  {activeInterview
                    ? "You already have an interview in progress."
                    : "Your latest interview insights are ready."}
                </span>
                <button
                  type="button"
                  className="button-secondary min-h-9 shrink-0 px-3 py-1.5 text-xs"
                  onClick={() => navigate(activeInterview ? "/interview" : "/results")}
                >
                  {activeInterview ? "Continue" : "View insights"}
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </Alert>
          )}

          <section className="panel panel-glow p-6 sm:p-8" aria-labelledby="setup-heading">
            <div className="mb-7 flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-brand/25 bg-brand-soft text-brand">
                {interview.resumeProcessed ? (
                  <SlidersHorizontal size={21} aria-hidden="true" />
                ) : (
                  <Target size={21} aria-hidden="true" />
                )}
              </span>
              <div>
                <p className="eyebrow mb-1.5">
                  {interview.resumeProcessed ? "Step 02 · Make it yours" : "Step 01 · Build your profile"}
                </p>
                <h2 id="setup-heading" className="text-xl font-black tracking-[-0.04em] text-ink sm:text-2xl">
                  {interview.resumeProcessed ? "Set up your interview" : "Start with your resume"}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted">
                  {interview.resumeProcessed
                    ? "Choose what you want to practice and how deep to go."
                    : "We will find your technical skills and personalize every question."}
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-5">
                <Alert onDismiss={() => setError("")}>{error}</Alert>
              </div>
            )}

            {!interview.resumeProcessed ? (
              <ResumeUploader onUpload={handleUpload} loading={uploading} />
            ) : (
              <div className="space-y-7">
                <ProfileReview
                  resumeData={interview.resumeData}
                  candidateName={interview.candidateName}
                  selectedSkills={interview.selectedSkills}
                  onNameChange={(candidateName) => interview.updateState({ candidateName })}
                  onSkillsChange={(selectedSkills) => interview.updateState({ selectedSkills })}
                  onReplaceResume={interview.clearEverything}
                />

                <div className="border-t border-line/70 pt-6">
                  <div className="mb-4 flex items-center gap-2">
                    <SlidersHorizontal size={17} className="text-accent" aria-hidden="true" />
                    <h3 className="text-sm font-extrabold text-ink">Interview preferences</h3>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-bold text-muted">
                      Total questions
                      <input
                        className="field mt-2 text-sm"
                        type="number"
                        min="1"
                        max="20"
                        value={interview.maximumQuestions}
                        onChange={(event) =>
                          interview.updateState({
                            maximumQuestions: Math.min(20, Math.max(1, Number(event.target.value))),
                          })
                        }
                      />
                      <span className="mt-1.5 block text-[0.7rem] font-normal">Choose between 1 and 20</span>
                    </label>

                    <label className="text-xs font-bold text-muted">
                      Questions per skill
                      <input
                        className="field mt-2 text-sm"
                        type="number"
                        min="1"
                        max="10"
                        value={interview.maximumQuestionsPerSkill}
                        onChange={(event) =>
                          interview.updateState({
                            maximumQuestionsPerSkill: Math.min(
                              10,
                              Math.max(1, Number(event.target.value)),
                            ),
                          })
                        }
                      />
                      <span className="mt-1.5 block text-[0.7rem] font-normal">Choose between 1 and 10</span>
                    </label>
                  </div>
                </div>

                <LoadingButton
                  type="button"
                  className="button-primary w-full"
                  loading={starting}
                  loadingText="Preparing your first question…"
                  disabled={activeInterview}
                  onClick={handleStart}
                >
                  Begin my interview <ArrowRight size={17} aria-hidden="true" />
                </LoadingButton>

                {starting && (
                  <p className="text-center text-xs leading-5 text-muted">
                    Your first question is being tailored to the skills you selected.
                  </p>
                )}
              </div>
            )}
          </section>

          <p className="flex items-center justify-center gap-2 px-4 text-center text-xs leading-5 text-muted">
            <LockKeyhole size={14} className="shrink-0 text-accent" aria-hidden="true" />
            Your resume is sent directly to your configured IntervAI backend.
          </p>
        </div>
      </div>
    </div>
  );
}
