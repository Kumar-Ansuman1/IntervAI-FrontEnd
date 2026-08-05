import { ArrowRight, BookOpenCheck, Flag, Layers3, LoaderCircle, Send, Sparkles, Target } from "lucide-react";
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
      setError("The current interview session is incomplete. Restart the interview and try again.");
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

      if (response.interview_finished) navigate("/results");
      else window.scrollTo({ top: 0, behavior: "smooth" });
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
        <Alert>The interview is active, but the current question is missing. Return to setup and begin a new interview.</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-2">Live adaptive interview</p>
          <h1 className="text-3xl font-black tracking-[-0.04em] text-ink">Hi {interview.candidateName}, let’s explore your thinking.</h1>
          <p className="mt-2 text-sm leading-6 text-muted">Answer naturally. IntervAI uses your response to decide what to ask next.</p>
        </div>
        <button type="button" className="button-ghost self-start text-sm sm:self-auto" onClick={() => setConfirmFinish(true)} disabled={submitting || finishing}>
          <Flag size={16} aria-hidden="true" /> Finish interview
        </button>
      </div>

      {confirmFinish && (
        <div className="panel mb-5 flex flex-col gap-4 border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between" role="alertdialog" aria-labelledby="finish-title">
          <div>
            <h2 id="finish-title" className="font-extrabold text-amber-950">Finish before reaching the question limit?</h2>
            <p className="mt-1 text-sm text-amber-800">Your submitted answers will remain in the results, but this current answer will not be evaluated.</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" className="button-secondary" onClick={() => setConfirmFinish(false)} disabled={finishing}>Keep going</button>
            <button type="button" className="button-danger" onClick={handleFinish} disabled={finishing}>
              {finishing && <LoaderCircle className="animate-spin" size={16} aria-hidden="true" />}
              {finishing ? "Finishing…" : "Finish now"}
            </button>
          </div>
        </div>
      )}

      {error && <div className="mb-5"><Alert onDismiss={() => setError("")}>{error}</Alert></div>}

      <InterviewProgress current={questionNumber} maximum={interview.maximumQuestions} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-5">
          <section className="panel animate-rise p-6 sm:p-8" aria-labelledby="current-question-heading">
            <div className="mb-5 flex flex-wrap gap-2">
              <MetaChip icon={Sparkles} label={question.skill || "Unknown skill"} />
              <MetaChip icon={Target} label={question.topic || "General"} />
              <MetaChip icon={Layers3} label={humanize(question.difficulty || "medium")} />
              <MetaChip icon={BookOpenCheck} label={humanize(question.question_type || "initial")} />
            </div>

            <p className="text-xs font-extrabold tracking-[0.12em] text-muted uppercase">Question {questionNumber}</p>
            <h2 id="current-question-heading" className="mt-3 text-xl font-black leading-8 tracking-[-0.02em] text-ink sm:text-2xl sm:leading-9">
              {question.question}
            </h2>

            <QuestionAudio key={questionNumber} question={question.question} questionNumber={questionNumber} disabled={submitting} />
          </section>

          <AudioRecorder
            key={questionNumber}
            questionNumber={questionNumber}
            onTranscript={(transcript) => interview.setAnswerDraft(questionNumber, transcript)}
            disabled={submitting}
          />

          <section className="panel p-6 sm:p-7" aria-labelledby="answer-heading">
            <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <label id="answer-heading" htmlFor="answer" className="font-extrabold text-ink">Review your answer</label>
              <span className="text-xs text-muted">{answer.trim().length} characters</span>
            </div>
            <p className="mb-4 text-sm leading-6 text-muted">Edit the transcript or type your answer manually. It is evaluated only after you submit.</p>
            <textarea
              id="answer"
              className="field min-h-52 resize-y leading-7"
              value={answer}
              onChange={(event) => interview.setAnswerDraft(questionNumber, event.target.value)}
              placeholder="Explain your reasoning, relevant concepts, and a practical example where possible…"
              disabled={submitting}
            />

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-xs leading-5 text-muted">Submitted answers cannot be edited because each one determines the next adaptive question.</p>
              <button type="button" className="button-primary shrink-0" onClick={handleSubmit} disabled={submitting || !answer.trim()}>
                {submitting ? <LoaderCircle className="animate-spin" size={17} aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
                {submitting ? "Analyzing response…" : "Submit & continue"}
                {!submitting && <ArrowRight size={16} aria-hidden="true" />}
              </button>
            </div>

            {submitting && <p className="mt-4 text-right text-xs text-muted">Your response is being scored and the next question is being generated. This can take up to two minutes.</p>}
          </section>

          {interview.latestAnalysis && <AnalysisCard analysis={interview.latestAnalysis} decision={interview.latestDecision} />}
        </div>

        <aside className="space-y-5">
          <section className="panel p-5">
            <p className="eyebrow mb-3">Interview focus</p>
            <h2 className="font-black text-ink">Selected skills</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {interview.selectedSkills.map((skill) => (
                <span key={skill} className={`rounded-full px-3 py-1.5 text-xs font-bold ${skill === question.skill ? "bg-brand text-white" : "bg-brand-soft text-brand-dark"}`}>
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section className="panel p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow mb-2">Submitted</p>
                <h2 className="font-black text-ink">Answer history</h2>
              </div>
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-lg font-black text-brand-dark">{interview.history.length}</span>
            </div>

            {interview.history.length ? (
              <ol className="mt-4 space-y-3">
                {[...interview.history].reverse().map((item) => (
                  <li key={item.questionNumber} className="rounded-xl border border-line bg-canvas/60 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-extrabold text-ink">Q{item.questionNumber} · {item.skill}</span>
                      <span className="text-xs font-black text-brand">{item.overallScore}/10</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">{item.question}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 rounded-xl bg-canvas/70 p-4 text-xs leading-5 text-muted">Your evaluated answers will appear here after the first submission.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function MetaChip({ icon: Icon, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas/70 px-3 py-1.5 text-xs font-bold text-muted">
      <Icon size={14} className="text-brand" aria-hidden="true" /> {label}
    </span>
  );
}
