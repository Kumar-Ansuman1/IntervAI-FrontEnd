import {
  ArrowUpRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Lightbulb,
  Printer,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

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
        ? Math.round(
            (history.reduce((sum, item) => sum + Number(item.analysis?.[key] || 0), 0) /
              history.length) *
              10,
          ) / 10
        : 0,
    ]),
  );

  const strengths = uniqueItems(history.flatMap((item) => item.analysis?.strengths || []));
  const missingConcepts = uniqueItems(history.flatMap((item) => item.analysis?.missing_concepts || []));
  const misconceptions = uniqueItems(history.flatMap((item) => item.analysis?.misconceptions || []));
  const skillAverages = getSkillAverages(history);
  const strongestDimension = history.length
    ? [...SCORE_FIELDS].sort((first, second) => dimensionAverages[second[0]] - dimensionAverages[first[0]])[0]
    : null;

  const startAgain = () => {
    interview.restartInterview();
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="animate-rise mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-200">
            <CheckCircle2 size={15} aria-hidden="true" /> Interview complete
          </div>
          <h1 className="text-3xl font-black tracking-[-0.06em] text-ink sm:text-5xl">
            Your interview <span className="gradient-text">debrief.</span>
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
            {interview.candidateName}, here is what your answers revealed and where to focus next.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" className="button-secondary text-xs" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" /> Print insights
          </button>
          <button type="button" className="button-primary text-xs" onClick={startAgain}>
            <RotateCcw size={16} aria-hidden="true" /> Practice again
          </button>
        </div>
      </div>

      <section className="panel panel-glow overflow-hidden" aria-labelledby="score-heading">
        <div className="grid gap-0 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col items-center justify-center border-b border-line/70 px-6 py-9 text-center lg:border-b-0 lg:border-r lg:px-9">
            <div className="score-ring" style={{ "--score-progress": `${Math.min(overallScore * 10, 100)}%` }}>
              <div className="score-ring-inner">
                <div>
                  <span className="block text-5xl font-black tracking-[-0.08em] text-ink">{overallScore}</span>
                  <span className="mt-0.5 block text-xs font-semibold text-muted">out of 10</span>
                </div>
              </div>
            </div>

            <h2 id="score-heading" className="mt-6 text-xl font-black tracking-tight text-ink">
              {getScoreLabel(overallScore, history.length)}
            </h2>
            <p className="mt-2 max-w-xs text-sm leading-6 text-muted">
              Averaged from the actual scores returned for {history.length} submitted
              {history.length === 1 ? " answer" : " answers"}.
            </p>
          </div>

          <div className="p-6 sm:p-8 lg:p-9">
            <div className="mb-7 flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow mb-2">Performance dimensions</p>
                <h3 className="text-lg font-black tracking-tight text-ink">What your answers showed</h3>
              </div>
              <span className="grid size-11 place-items-center rounded-2xl border border-brand/25 bg-brand-soft text-brand">
                <BarChart3 size={20} aria-hidden="true" />
              </span>
            </div>

            <div className="space-y-5">
              {SCORE_FIELDS.map(([key, label], index) => {
                const value = dimensionAverages[key];

                return (
                  <div key={key}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="font-semibold text-ink">{label}</span>
                      <span className="font-black text-brand-dark">{value}<span className="text-muted">/10</span></span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-line">
                      <div
                        className={`h-full rounded-full transition-[width] duration-700 ${
                          index % 2 === 0 ? "bg-brand" : "bg-accent"
                        }`}
                        style={{ width: `${Math.min(value * 10, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {strongestDimension && (
              <p className="mt-7 rounded-xl border border-accent/20 bg-accent-soft/60 px-4 py-3 text-xs leading-5 text-cyan-100">
                Your strongest dimension was <strong>{strongestDimension[1].toLowerCase()}</strong>,
                averaging {dimensionAverages[strongestDimension[0]]}/10.
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <StatCard icon={CheckCircle2} label="Answers evaluated" value={history.length} detail="Responses scored by the interview agent" />
        <StatCard icon={Target} label="Skills covered" value={skillAverages.length} detail="Distinct technical areas explored" />
        <StatCard
          icon={Award}
          label="Best answer"
          value={history.length ? `${Math.max(...history.map((item) => Number(item.overallScore || 0)))}/10` : "—"}
          detail="Your highest-scoring submitted response"
        />
      </div>

      {skillAverages.length > 0 && (
        <section className="panel mt-5 p-6 sm:p-7" aria-labelledby="skills-heading">
          <div className="mb-5">
            <p className="eyebrow mb-2">Skill-by-skill view</p>
            <h2 id="skills-heading" className="text-lg font-black tracking-tight text-ink">
              How each topic area went
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {skillAverages.map(({ skill, score, count }) => (
              <div key={skill} className="metric-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-ink">{skill}</p>
                    <p className="mt-1 text-xs text-muted">{count} {count === 1 ? "question" : "questions"}</p>
                  </div>
                  <span className="text-sm font-black text-brand-dark">{score}/10</span>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(score * 10, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <SummaryList
          icon={Sparkles}
          title="What you did well"
          items={strengths}
          tone="positive"
          empty="The evaluator did not return any specific strengths."
        />
        <SummaryList
          icon={Lightbulb}
          title="Where to go deeper"
          items={missingConcepts}
          tone="warning"
          empty="No missing concepts were identified in your responses."
        />
        <SummaryList
          icon={CircleAlert}
          title="Ideas to revisit"
          items={misconceptions}
          tone="negative"
          empty="No misconceptions were identified in your responses."
        />
      </div>

      <section className="panel mt-5 p-6 sm:p-8" aria-labelledby="history-heading">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow mb-2">Every response, unpacked</p>
            <h2 id="history-heading" className="text-xl font-black tracking-tight text-ink">
              Your complete interview
            </h2>
          </div>
          <p className="text-xs text-muted">Open a question to review the answer and feedback.</p>
        </div>

        {history.length ? (
          <div className="space-y-3">
            {history.map((item) => (
              <details key={item.questionNumber} className="group rounded-2xl border border-line bg-canvas/55 open:border-brand/30 open:bg-canvas/80">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 sm:gap-4 sm:p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-brand/25 bg-brand-soft text-sm font-black text-brand-dark">
                    Q{item.questionNumber}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-ink">{item.skill} · {item.topic}</p>
                    <p className="mt-1 text-xs text-muted">
                      {humanize(item.difficulty)} · {humanize(item.questionType)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-black text-brand-dark">{item.overallScore}/10</span>
                  <ChevronDown className="shrink-0 text-muted transition group-open:rotate-180" size={18} aria-hidden="true" />
                </summary>

                <div className="border-t border-line/70 px-4 py-5 sm:px-5">
                  <div className="grid gap-5 lg:grid-cols-2">
                    <div>
                      <p className="text-[0.68rem] font-extrabold tracking-wider text-accent uppercase">The question</p>
                      <p className="mt-2 text-sm font-semibold leading-7 text-ink">{item.question}</p>
                    </div>
                    <div>
                      <p className="text-[0.68rem] font-extrabold tracking-wider text-brand uppercase">Your answer</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted">{item.answer}</p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-brand/20 bg-brand-soft/60 p-4">
                    <p className="text-[0.68rem] font-extrabold tracking-wider text-brand-dark uppercase">
                      Evaluator feedback
                    </p>
                    <p className="mt-2 text-sm leading-7 text-muted">
                      {item.analysis?.feedback || "No feedback was returned for this answer."}
                    </p>
                  </div>

                  {item.decision && (
                    <div className="mt-4 flex items-center gap-2 text-xs text-muted">
                      <ArrowUpRight size={15} className="text-accent" aria-hidden="true" />
                      Next adaptation:
                      <strong className="font-bold text-ink">{humanize(item.decision.action)}</strong>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-canvas/55 p-8 text-center text-sm text-muted">
            The interview ended before an answer was submitted, so there is no scored history yet.
          </div>
        )}
      </section>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 print:hidden sm:flex-row">
        <button type="button" className="button-primary" onClick={startAgain}>
          <RotateCcw size={17} aria-hidden="true" /> Start another interview
        </button>
        <button type="button" className="button-ghost" onClick={() => navigate("/")}>
          Return to setup
        </button>
      </div>
    </div>
  );
}

function getScoreLabel(score, answerCount) {
  if (!answerCount) return "No answers submitted";
  if (score >= 8) return "Strong technical foundation";
  if (score >= 6) return "A solid base to build on";
  if (score >= 4) return "Good starting point for practice";
  return "Clear opportunities to improve";
}

function getSkillAverages(history) {
  const grouped = new Map();

  history.forEach((item) => {
    const skill = item.skill || "General";
    const previous = grouped.get(skill) || { total: 0, count: 0 };
    grouped.set(skill, {
      total: previous.total + Number(item.overallScore || 0),
      count: previous.count + 1,
    });
  });

  return [...grouped.entries()].map(([skill, { total, count }]) => ({
    skill,
    count,
    score: Math.round((total / count) * 10) / 10,
  }));
}

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <section className="panel p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-xl border border-line bg-canvas/65 text-accent">
          <Icon size={18} aria-hidden="true" />
        </span>
        <span className="text-2xl font-black tracking-tight text-ink">{value}</span>
      </div>
      <h2 className="mt-4 text-sm font-extrabold text-ink">{label}</h2>
      <p className="mt-1 text-xs leading-5 text-muted">{detail}</p>
    </section>
  );
}

function SummaryList({ icon: Icon, title, items, tone, empty }) {
  const tones = {
    positive: "border-emerald-400/20 bg-emerald-500/8 text-emerald-100",
    warning: "border-amber-400/20 bg-amber-500/8 text-amber-100",
    negative: "border-red-400/20 bg-red-500/8 text-red-100",
  };

  return (
    <section className={`rounded-2xl border p-5 ${tones[tone]}`}>
      <h2 className="flex items-center gap-2 text-sm font-black">
        <Icon size={17} aria-hidden="true" /> {title}
      </h2>
      {items.length ? (
        <ul className="mt-4 space-y-2.5 text-xs leading-6">
          {items.slice(0, 8).map((item) => <li key={item}>• {item}</li>)}
        </ul>
      ) : (
        <p className="mt-4 text-xs leading-6 opacity-70">{empty}</p>
      )}
    </section>
  );
}
