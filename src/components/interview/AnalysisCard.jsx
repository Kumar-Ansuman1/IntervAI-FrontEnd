import { ArrowUpRight, CheckCircle2, CircleAlert, Lightbulb, MessageSquareText } from "lucide-react";

import { calculateAnswerScore, humanize, SCORE_FIELDS } from "../../utils/score";

export default function AnalysisCard({ analysis, decision, compact = false }) {
  if (!analysis) return null;

  const score = calculateAnswerScore(analysis);

  return (
    <section className={`panel panel-glow animate-rise ${compact ? "p-5" : "p-6 sm:p-7"}`} aria-labelledby="analysis-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow mb-2">Previous response</p>
          <h2 id="analysis-heading" className="text-lg font-black tracking-tight text-ink">How that answer landed</h2>
        </div>
        <div className="inline-flex items-baseline gap-1 self-start rounded-2xl border border-brand/30 bg-brand-soft px-4 py-2 text-brand-dark">
          <span className="text-2xl font-black">{score}</span>
          <span className="text-xs font-bold">/ 10</span>
        </div>
      </div>

      <div className={`mt-5 grid gap-2 ${compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
        {SCORE_FIELDS.map(([key, label]) => (
          <div key={key} className="metric-card p-3">
            <p className="text-[0.68rem] font-semibold leading-4 text-muted">{label}</p>
            <p className="mt-1.5 text-lg font-black text-ink">
              {analysis[key] ?? 0}<span className="text-[0.68rem] font-semibold text-muted">/10</span>
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-line/70 bg-canvas/60 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold text-ink">
          <MessageSquareText size={16} className="text-accent" aria-hidden="true" /> Feedback
        </div>
        <p className="text-sm leading-6 text-muted">{analysis.feedback || "No feedback was returned."}</p>
      </div>

      {!compact && (
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <InsightList icon={CheckCircle2} title="Strengths" items={analysis.strengths} tone="positive" />
          <InsightList icon={Lightbulb} title="Missing concepts" items={analysis.missing_concepts} tone="warning" />
          <InsightList icon={CircleAlert} title="Misconceptions" items={analysis.misconceptions} tone="negative" />
        </div>
      )}

      {decision && (
        <div className="mt-5 flex flex-col gap-2 rounded-xl border border-brand/20 bg-brand-soft/60 p-4 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-extrabold text-brand-dark">Next: {humanize(decision.action)}</span>
            <span className="ml-2 text-muted">· {humanize(decision.next_difficulty)} difficulty</span>
          </div>
          <ArrowUpRight size={16} className="shrink-0 text-accent" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}

function InsightList({ icon: Icon, title, items = [], tone }) {
  const tones = {
    positive: "border-emerald-400/20 bg-emerald-500/8 text-emerald-200",
    warning: "border-amber-400/20 bg-amber-500/8 text-amber-200",
    negative: "border-red-400/20 bg-red-500/8 text-red-200",
  };

  return (
    <div className={`rounded-xl border p-4 ${tones[tone]}`}>
      <h3 className="flex items-center gap-2 text-xs font-extrabold">
        <Icon size={15} aria-hidden="true" /> {title}
      </h3>
      {items.length ? (
        <ul className="mt-3 space-y-2 text-xs leading-5">
          {items.map((item) => <li key={item}>• {item}</li>)}
        </ul>
      ) : (
        <p className="mt-3 text-xs opacity-70">Nothing noted.</p>
      )}
    </div>
  );
}
