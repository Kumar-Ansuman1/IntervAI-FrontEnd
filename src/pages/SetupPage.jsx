import { ArrowRight, BrainCircuit, Gauge, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Alert from "../components/common/Alert";
import LoadingButton from "../components/common/LoadingButton";
import PageHeading from "../components/common/PageHeading";
import ProfileReview from "../components/setup/ProfileReview";
import ResumeUploader from "../components/setup/ResumeUploader";
import { useInterview } from "../context/InterviewContext";
import { startInterview, uploadResume } from "../services/api";

const featureItems = [
  { icon: BrainCircuit, label: "Adaptive questions", detail: "Difficulty changes with every response." },
  { icon: Gauge, label: "Evidence-led scoring", detail: "Four technical dimensions per answer." },
  { icon: ShieldCheck, label: "Candidate control", detail: "Review every transcript before submitting." },
];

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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <PageHeading
        eyebrow="AI-powered technical assessment"
        title="An interview that listens, learns, and adapts."
        description="Upload a résumé, choose the skills that matter, and run a focused technical interview shaped by each candidate response."
      />

      {(activeInterview || completedInterview) && (
        <div className="mx-auto mb-6 max-w-5xl">
          <Alert variant="info">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{activeInterview ? "An interview is currently in progress." : "Your latest interview results are ready."}</span>
              <button
                type="button"
                className="button-secondary min-h-9 shrink-0 px-3 py-1.5 text-xs"
                onClick={() => navigate(activeInterview ? "/interview" : "/results")}
              >
                {activeInterview ? "Continue interview" : "View results"} <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </Alert>
        </div>
      )}

      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.78fr_1.22fr]">
        <aside className="panel overflow-hidden p-6 sm:p-7">
          <div className="mb-7">
            <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
              <Sparkles size={21} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-black tracking-[-0.035em] text-ink">What to expect</h2>
            <p className="mt-2 text-sm leading-6 text-muted">IntervAI keeps the experience structured while the question path remains unique to the candidate.</p>
          </div>

          <div className="space-y-5">
            {featureItems.map(({ icon: Icon, label, detail }, index) => (
              <div key={label} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-ink">{String(index + 1).padStart(2, "0")} · {label}</p>
                  <p className="mt-1 text-xs leading-5 text-muted">{detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl bg-brand p-5 text-white">
            <p className="text-xs font-bold tracking-[0.12em] text-white/65 uppercase">Before you begin</p>
            <p className="mt-2 text-sm leading-6 text-white/90">Use a clear PDF résumé and allow microphone access if you want voice transcription.</p>
          </div>
        </aside>

        <section className="panel p-6 sm:p-8" aria-labelledby="setup-heading">
          <div className="mb-6 flex items-start gap-3 border-b border-line pb-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
              {interview.resumeProcessed ? <SlidersHorizontal size={20} aria-hidden="true" /> : <span className="text-sm font-black">1</span>}
            </span>
            <div>
              <h2 id="setup-heading" className="text-xl font-black tracking-tight text-ink">
                {interview.resumeProcessed ? "Review and configure" : "Upload candidate résumé"}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {interview.resumeProcessed ? "Confirm the extracted profile and set interview limits." : "IntervAI currently accepts text-based PDF files."}
              </p>
            </div>
          </div>

          {error && <div className="mb-5"><Alert onDismiss={() => setError("")}>{error}</Alert></div>}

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

              <div className="border-t border-line pt-6">
                <div className="mb-4 flex items-center gap-2">
                  <SlidersHorizontal size={18} className="text-brand" aria-hidden="true" />
                  <h3 className="font-extrabold text-ink">Interview limits</h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-bold text-ink">
                    Maximum total questions
                    <input
                      className="field mt-2"
                      type="number"
                      min="1"
                      max="20"
                      value={interview.maximumQuestions}
                      onChange={(event) => interview.updateState({ maximumQuestions: Math.min(20, Math.max(1, Number(event.target.value))) })}
                    />
                    <span className="mt-1 block text-xs font-normal text-muted">Between 1 and 20</span>
                  </label>
                  <label className="text-sm font-bold text-ink">
                    Maximum per skill
                    <input
                      className="field mt-2"
                      type="number"
                      min="1"
                      max="10"
                      value={interview.maximumQuestionsPerSkill}
                      onChange={(event) => interview.updateState({ maximumQuestionsPerSkill: Math.min(10, Math.max(1, Number(event.target.value))) })}
                    />
                    <span className="mt-1 block text-xs font-normal text-muted">Between 1 and 10</span>
                  </label>
                </div>
              </div>

              <LoadingButton
                type="button"
                className="button-primary w-full"
                loading={starting}
                loadingText="Generating your first question…"
                disabled={activeInterview}
                onClick={handleStart}
              >
                Start adaptive interview <ArrowRight size={17} aria-hidden="true" />
              </LoadingButton>
              {starting && <p className="text-center text-xs leading-5 text-muted">IntervAI is preparing a question based on the selected skills. This may take up to 90 seconds.</p>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
