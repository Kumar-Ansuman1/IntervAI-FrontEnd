import {
  Activity,
  ArrowRight,
  BookOpenCheck,
  Flag,
  Layers3,
  LoaderCircle,
  MessageSquareText,
  Send,
  Sparkles,
  Target,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Alert from "../components/common/Alert";
import AnalysisCard from "../components/interview/AnalysisCard";
import AudioRecorder from "../components/interview/AudioRecorder";
import InterviewProgress from "../components/interview/InterviewProgress";
import QuestionAudio from "../components/interview/QuestionAudio";
import { useInterview } from "../context/InterviewContext";
import { finishInterview, submitAnswer } from "../services/api";
import { calculateAnswerScore, humanize } from "../utils/score";

export default function InterviewPage() {
  const navigate = useNavigate();
  const interview = useInterview();
  const [submitting, setSubmitting] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [error, setError] = useState("");

  const question = interview.currentQuestion;
  const questionNumber = interview.currentQuestionNumber;
  const answer = interview.answerDrafts[questionNumber] || "";

  const handleSubmit = async () => {
    const candidateAnswer = answer.trim();
    setError("");

    if (!candidateAnswer) {
      setError("Record or type an answer before submitting.");
      return;
    }

    if (!interview.interviewId || !question) {
      setError("This interview session is incomplete. Restart the interview and try again.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await submitAnswer(interview.interviewId, candidateAnswer);
      const historyEntry = {
        questionNumber,
        question: question.question,
        answer: candidateAnswer,
        skill: question.skill,
        topic: question.topic,
        difficulty: question.difficulty,
        questionType: question.question_type,
        analysis: response.analysis,
        decision: response.decision,
        overallScore: calculateAnswerScore(response.analysis),
      };

      interview.acceptAnswerResult({
        response,
        question: { questionNumber },
        answer: candidateAnswer,
        historyEntry,
      });

      if (response.interview_finished) {
        navigate("/results");
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = async () => {
    if (!interview.interviewId || finishing) return;

    setError("");
    setFinishing(true);

    try {
      await finishInterview(interview.interviewId);
      interview.markFinished();
      navigate("/results");
    } catch (finishError) {
      setError(finishError.message);
      setConfirmFinish(false);
    } finally {
      setFinishing(false);
    }
  };

  if (!question) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Alert>
          The interview is active, but its current question is missing. Return to setup and begin again.
        </Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="status-dot" aria-hidden="true" />
            <p className="eyebrow">Live interview session</p>
          </div>
          <h1 className="text-2xl font-black tracking-[-0.055em] text-ink sm:text-4xl">
            You have got this, <span className="gradient-text">{interview.candidateName}</span>.
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Take your time. Every answer helps the interview adapt to your understanding.
          </p>
        </div>

        <button
          type="button"
          className="button-ghost self-start text-xs sm:self-auto"
          onClick={() => setConfirmFinish(true)}
          disabled={submitting || finishing}
        >
          <Flag size={15} aria-hidden="true" /> End interview
        </button>
      </div>

      {confirmFinish && (
        <div
          className="mb-5 flex flex-col gap-4 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-5 sm:flex-row sm:items-center sm:justify-between"
          role="alertdialog"
          aria-labelledby="finish-title"
        >
          <div>
            <h2 id="finish-title" className="font-extrabold text-amber-100">Finish early?</h2>
            <p className="mt-1 text-sm text-amber-100/75">
              Submitted answers will appear in your insights, but your current draft will not be scored.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" className="button-secondary" onClick={() => setConfirmFinish(false)} disabled={finishing}>
              Keep going
            </button>
            <button type="button" className="button-danger" onClick={handleFinish} disabled={finishing}>
              {finishing && <LoaderCircle className="animate-spin" size={16} aria-hidden="true" />}
              {finishing ? "Finishing…" : "Finish now"}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-5">
          <Alert onDismiss={() => setError("")}>{error}</Alert>
        </div>
      )}

      <InterviewProgress current={questionNumber} maximum={interview.maximumQuestions} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-5">
          <section className="panel panel-glow animate-rise p-6 sm:p-8" aria-labelledby="current-question-heading">
            <div className="flex flex-wrap gap-2">
              <MetaChip icon={Sparkles} label={question.skill || "General skill"} highlight />
              <MetaChip icon={Target} label={question.topic || "General topic"} />
              <MetaChip icon={Layers3} label={humanize(question.difficulty || "medium")} />
              <MetaChip icon={BookOpenCheck} label={humanize(question.question_type || "initial")} />
            </div>

            <div className="mt-8 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl border border-brand/25 bg-brand-soft text-brand">
                <MessageSquareText size={19} aria-hidden="true" />
              </span>
              <p className="text-xs font-extrabold tracking-[0.14em] text-muted uppercase">
                Question {questionNumber}
              </p>
            </div>

            <h2
              id="current-question-heading"
              className="mt-4 max-w-3xl text-xl font-black leading-9 tracking-[-0.035em] text-ink sm:text-2xl sm:leading-10"
            >
              {question.question}
            </h2>

            {question.focus && (
              <p className="mt-3 text-xs leading-5 text-muted">
                Focus: <span className="text-brand-dark">{question.focus}</span>
              </p>
            )}

            <QuestionAudio
              key={questionNumber}
              question={question.question}
              questionNumber={questionNumber}
              disabled={submitting}
            />
          </section>

          <AudioRecorder
            key={questionNumber}
            questionNumber={questionNumber}
            onTranscript={(transcript) => interview.setAnswerDraft(questionNumber, transcript)}
            disabled={submitting}
          />

          <section className="panel p-6 sm:p-7" aria-labelledby="answer-heading">
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <label id="answer-heading" htmlFor="answer" className="text-base font-extrabold text-ink">
                Your answer, ready when you are
              </label>
              <span className="text-xs font-semibold text-muted">{answer.trim().length} characters</span>
            </div>

            <p className="mb-4 text-sm leading-6 text-muted">
              Edit your transcript or type directly. Nothing is evaluated until you submit.
            </p>

            <textarea
              id="answer"
              className="field min-h-48 resize-y text-sm leading-7"
              value={answer}
              onChange={(event) => interview.setAnswerDraft(questionNumber, event.target.value)}
              placeholder="Explain your reasoning, describe the key concepts, and add a practical example if you can…"
              disabled={submitting}
            />

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-sm text-xs leading-5 text-muted">
                Each submitted answer determines the next question and cannot be edited afterward.
              </p>
              <button
                type="button"
                className="button-primary shrink-0"
                onClick={handleSubmit}
                disabled={submitting || !answer.trim()}
              >
                {submitting ? (
                  <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                ) : (
                  <Send size={17} aria-hidden="true" />
                )}
                {submitting ? "Analyzing your answer…" : "Submit answer"}
                {!submitting && <ArrowRight size={16} aria-hidden="true" />}
              </button>
            </div>

            {submitting && (
              <p className="mt-4 text-right text-xs text-muted">
                Scoring your response and choosing the best next question…
              </p>
            )}
          </section>

          {interview.latestAnalysis && (
            <AnalysisCard analysis={interview.latestAnalysis} decision={interview.latestDecision} />
          )}
        </div>

        <aside className="space-y-5 xl:sticky xl:top-25 xl:self-start">
          <section className="panel p-5">
            <div className="flex items-center gap-2">
              <Target size={16} className="text-accent" aria-hidden="true" />
              <p className="eyebrow">Practice focus</p>
            </div>
            <h2 className="mt-3 text-sm font-black text-ink">Skills in this interview</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {interview.selectedSkills.map((skill) => (
                <span
                  key={skill}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    skill === question.skill
                      ? "border-brand/45 bg-brand-soft text-brand-dark"
                      : "border-line bg-canvas/55 text-muted"
                  }`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section className="panel p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Activity size={16} className="text-accent" aria-hidden="true" />
                  <p className="eyebrow">Your progress</p>
                </div>
                <h2 className="mt-3 text-sm font-black text-ink">Answers so far</h2>
              </div>
              <span className="grid size-10 place-items-center rounded-xl border border-brand/25 bg-brand-soft text-lg font-black text-brand-dark">
                {interview.history.length}
              </span>
            </div>

            {interview.history.length ? (
              <ol className="mt-4 space-y-3">
                {[...interview.history].reverse().map((item) => (
                  <li key={item.questionNumber} className="metric-card p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-extrabold text-ink">Q{item.questionNumber} · {item.skill}</span>
                      <span className="text-xs font-black text-brand">{item.overallScore}/10</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">{item.question}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="metric-card mt-4 p-4 text-xs leading-5 text-muted">
                Your evaluated answers and scores will show up here after your first response.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-accent/20 bg-accent-soft/55 p-5">
            <p className="text-xs font-black text-cyan-100">A quick reminder</p>
            <p className="mt-2 text-xs leading-6 text-cyan-100/70">
              Think out loud, explain your assumptions, and use examples. You can always edit a transcript before submitting it.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function MetaChip({ icon: Icon, label, highlight = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
        highlight
          ? "border-brand/35 bg-brand-soft text-brand-dark"
          : "border-line bg-canvas/65 text-muted"
      }`}
    >
      <Icon size={14} className={highlight ? "text-accent" : "text-brand"} aria-hidden="true" />
      {label}
    </span>
  );
}
