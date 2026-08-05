import { Award, CheckCircle2, ChevronDown, CircleAlert, Lightbulb, RotateCcw, Sparkles, Target } from "lucide-react";
import { useNavigate } from "react-router-dom";

import PageHeading from "../components/common/PageHeading";
import { useInterview } from "../context/InterviewContext";
import { calculateInterviewScore, humanize, SCORE_FIELDS, uniqueItems } from "../utils/score";

export default function ResultsPage() {
  const navigate = useNavigate();
  const interview = useInterview();
  const history = interview.history;
  const overallScore = calculateInterviewScore(history);

  const dimensionAverages = Object.fromEntries(
    SCORE_FIELDS.map(([key]) => [
      key,
      history.length
        ? Math.round((history.reduce((sum, item) => sum + Number(item.analysis?.[key] || 0), 0) / history.length) * 10) / 10
        : 0,
    ]),
  );

  const strengths = uniqueItems(history.flatMap((item) => item.analysis?.strengths || []));
  const missingConcepts = uniqueItems(history.flatMap((item) => item.analysis?.missing_concepts || []));
  const misconceptions = uniqueItems(history.flatMap((item) => item.analysis?.misconceptions || []));

  const startAgain = () => {
    interview.restartInterview();
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <PageHeading
        eyebrow="Interview complete"
        title={`Technical interview summary for ${interview.candidateName}`}
        description="A consolidated view of the submitted responses. Scores are averaged from correctness, completeness, clarity, and practical understanding."
      >
        <div className="mt-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-2 text-sm font-extrabold text-brand-dark">
            <CheckCircle2 size={17} aria-hidden="true" /> {history.length} {history.length === 1 ? "answer" : "answers"} evaluated
          </span>
        </div>
      </PageHeading>

      <section className="panel overflow-hidden">
        <div className="grid md:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col items-center justify-center bg-brand p-8 text-center text-white sm:p-10">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/10">
              <Award size={28} aria-hidden="true" />
            </span>
            <p className="mt-5 text-xs font-extrabold tracking-[0.16em] text-white/60 uppercase">Average technical score</p>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-6xl font-black tracking-[-0.06em]">{overallScore}</span>
              <span className="text-xl font-bold text-white/60">/10</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/75">This is a frontend-calculated average across all submitted adaptive interview turns.</p>
          </div>

          <div className="p-6 sm:p-8">
            <p className="eyebrow mb-3">Dimension breakdown</p>
            <div className="space-y-5">
              {SCORE_FIELDS.map(([key, label]) => {
                const value = dimensionAverages[key];
                return (
                  <div key={key}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="font-bold text-ink">{label}</span>
                      <span className="font-black text-brand">{value}/10</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-brand-soft">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(value * 10, 100)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <SummaryList icon={Sparkles} title="Strengths" items={strengths} tone="positive" empty="No strengths were returned for the submitted answers." />
        <SummaryList icon={Lightbulb} title="Growth areas" items={missingConcepts} tone="warning" empty="No missing concepts were returned." />
        <SummaryList icon={CircleAlert} title="Misconceptions" items={misconceptions} tone="negative" empty="No misconceptions were identified." />
      </div>

      <section className="mt-6 panel p-6 sm:p-8" aria-labelledby="history-heading">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow mb-2">Full evidence</p>
            <h2 id="history-heading" className="text-2xl font-black tracking-tight text-ink">Question history</h2>
          </div>
          <p className="text-sm text-muted">Open any response for detailed feedback.</p>
        </div>

        {history.length ? (
          <div className="space-y-3">
            {history.map((item) => (
              <details key={item.questionNumber} className="group rounded-2xl border border-line bg-canvas/55 open:bg-white">
                <summary className="flex list-none items-center gap-4 p-4 sm:p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-sm font-black text-brand-dark">Q{item.questionNumber}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold text-ink">{item.skill} · {item.topic}</p>
                    <p className="mt-1 text-xs text-muted">{humanize(item.difficulty)} · {humanize(item.questionType)}</p>
                  </div>
                  <span className="text-sm font-black text-brand">{item.overallScore}/10</span>
                  <ChevronDown className="text-muted transition group-open:rotate-180" size={18} aria-hidden="true" />
                </summary>

                <div className="border-t border-line px-4 py-5 sm:px-5">
                  <div className="grid gap-5 lg:grid-cols-2">
                    <div>
                      <p className="text-xs font-extrabold tracking-wider text-muted uppercase">Question</p>
                      <p className="mt-2 text-sm font-semibold leading-6 text-ink">{item.question}</p>
                    </div>
                    <div>
                      <p className="text-xs font-extrabold tracking-wider text-muted uppercase">Candidate answer</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{item.answer}</p>
                    </div>
                  </div>
                  <div className="mt-5 rounded-xl bg-brand-soft/55 p-4">
                    <p className="text-xs font-extrabold tracking-wider text-brand uppercase">Feedback</p>
                    <p className="mt-2 text-sm leading-6 text-muted">{item.analysis?.feedback || "No feedback available."}</p>
                  </div>
                  {item.decision && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                      <Target size={14} className="text-brand" aria-hidden="true" />
                      Controller decision: <strong className="text-ink">{humanize(item.decision.action)}</strong>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-canvas/60 p-8 text-center text-sm text-muted">
            The interview ended before an answer was submitted, so there is no scored history yet.
          </div>
        )}
      </section>

      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button type="button" className="button-primary" onClick={startAgain}>
          <RotateCcw size={17} aria-hidden="true" /> Start another interview
        </button>
        <button type="button" className="button-ghost" onClick={() => navigate("/")}>Return to setup</button>
      </div>
    </div>
  );
}

function SummaryList({ icon: Icon, title, items, tone, empty }) {
  const tones = {
    positive: "border-emerald-200 bg-emerald-50/70 text-emerald-900",
    warning: "border-amber-200 bg-amber-50/70 text-amber-900",
    negative: "border-red-200 bg-red-50/70 text-red-900",
  };

  return (
    <section className={`rounded-2xl border p-5 ${tones[tone]}`}>
      <h2 className="flex items-center gap-2 font-black"><Icon size={18} aria-hidden="true" /> {title}</h2>
      {items.length ? (
        <ul className="mt-4 space-y-2 text-sm leading-6">
          {items.slice(0, 8).map((item) => <li key={item}>• {item}</li>)}
        </ul>
      ) : (
        <p className="mt-4 text-sm leading-6 opacity-70">{empty}</p>
      )}
    </section>
  );
}
