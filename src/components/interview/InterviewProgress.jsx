import { Clock3 } from "lucide-react";

export default function InterviewProgress({ current, maximum }) {
  const percentage = Math.min((current / maximum) * 100, 100);

  return (
    <div className="panel mb-5 px-5 py-4">
      <div className="mb-3 flex items-center justify-between gap-4 text-sm">
        <span className="font-extrabold text-ink">Question {current} of up to {maximum}</span>
        <span className="flex items-center gap-1.5 font-semibold text-muted">
          <Clock3 size={15} aria-hidden="true" /> Adaptive pace
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-brand-soft" role="progressbar" aria-valuemin="1" aria-valuemax={maximum} aria-valuenow={current}>
        <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
