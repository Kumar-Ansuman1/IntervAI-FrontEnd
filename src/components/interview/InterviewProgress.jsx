import { Clock3 } from "lucide-react";

export default function InterviewProgress({ current, maximum }) {
  const safeMaximum = Math.max(1, Number(maximum) || 1);
  const percentage = Math.min((current / safeMaximum) * 100, 100);

  return (
    <div className="panel mb-6 px-5 py-4 sm:px-6">
      <div className="mb-3.5 flex items-center justify-between gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="font-black text-ink">Question {current}</span>
          <span className="text-muted">of up to {safeMaximum}</span>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
          <Clock3 size={14} className="text-accent" aria-hidden="true" /> Adaptive pace
        </span>
      </div>

      <div
        className="flex h-2 gap-1.5"
        role="progressbar"
        aria-label="Interview progress"
        aria-valuemin="1"
        aria-valuemax={safeMaximum}
        aria-valuenow={Math.min(current, safeMaximum)}
        aria-valuetext={`${Math.round(percentage)} percent complete`}
      >
        {Array.from({ length: safeMaximum }, (_, index) => (
          <span
            key={index}
            className={`h-full min-w-0 flex-1 rounded-full transition-all duration-500 ${
              index < current - 1
                ? "bg-brand"
                : index === current - 1
                  ? "bg-accent shadow-[0_0_12px_rgba(34,211,238,0.6)]"
                  : "bg-line"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
