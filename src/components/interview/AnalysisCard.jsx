import { ArrowUpRight, CheckCircle2, CircleAlert, Lightbulb, MessageSquareText } from "lucide-react";

import { calculateAnswerScore, humanize, SCORE_FIELDS } from "../../utils/score";

export default function AnalysisCard({ analysis, decision, compact = false }) {
  if (!analysis) return null;
  const score = calculateAnswerScore(analysis);

  return (
    <section className={`panel animate-rise ${compact ? "p-5" : "p-6 sm:p-7"}`} aria-labelledby="analysis-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow mb-2">Previous response</p>
          <h2 id="analysis-heading" className="text-xl font-black tracking-tight text-ink">Answer analysis</h2>
        </div>
        <div className="inline-flex items-baseline gap-1 self-start rounded-2xl bg-brand-soft px-4 py-2 text-brand-dark">
          <span className="text-2xl font-black">{score}</span>
          <span className="text-sm font-bold">/ 10</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SCORE_FIELDS.map(([key, label]) => (
          <div key={key} className="rounded-xl border border-line bg-canvas/60 p-3">
            <p className="text-xs font-semibold leading-4 text-muted">{label}</p>
            <p className="mt-1 text-lg font-black text-ink">{analysis[key] ?? 0}<span className="text-xs text-muted">/10</span></p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-xl bg-canvas/70 p-4">
        <div className="mb-2 flex items-center gap-2 font-bold text-ink"><MessageSquareText size={17} className="text-brand" aria-hidden="true" /> Feedback</div>
        <p className="text-sm leading-6 text-muted">{analysis.feedback || "No feedback was returned."}</p>
      </div>

      {!compact && (
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <InsightList icon={CheckCircle2} title="Strengths" items={analysis.strengths} tone="positive" />
          <InsightList icon={Lightbulb} title="Missing concepts" items={analysis.missing_concepts} tone="warning" />
          <InsightList icon={CircleAlert} title="Misconceptions" items={analysis.misconceptions} tone="negative" />
        </div>
      )}

      {decision && (
        <div className="mt-5 flex flex-col gap-2 rounded-xl border border-brand/15 bg-brand-soft/60 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-extrabold text-brand-dark">Next: {humanize(decision.action)}</span>
            <span className="ml-2 text-muted">at {humanize(decision.next_difficulty)} difficulty</span>
          </div>
          <ArrowUpRight size={17} className="shrink-0 text-brand" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}

function InsightList({ icon: Icon, title, items = [], tone }) {
  const tones = {
    positive: "bg-emerald-50 text-emerald-800",
    warning: "bg-amber-50 text-amber-800",
    negative: "bg-red-50 text-red-800",
  };

  return (
    <div className={`rounded-xl p-4 ${tones[tone]}`}>
      <h3 className="flex items-center gap-2 text-sm font-extrabold"><Icon size={16} aria-hidden="true" /> {title}</h3>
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
