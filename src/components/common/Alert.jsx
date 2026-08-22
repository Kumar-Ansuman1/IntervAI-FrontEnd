import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const styles = {
  error: {
    icon: AlertCircle,
    className: "border-red-400/30 bg-red-500/10 text-red-100",
  },
  success: {
    icon: CheckCircle2,
    className: "border-emerald-400/30 bg-emerald-500/10 text-emerald-100",
  },
  info: {
    icon: Info,
    className: "border-cyan-400/30 bg-cyan-500/10 text-cyan-100",
  },
};

export default function Alert({ children, variant = "error", onDismiss }) {
  const config = styles[variant] || styles.error;
  const Icon = config.icon;

  return (
    <div className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${config.className}`} role={variant === "error" ? "alert" : "status"}>
      <Icon className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
      <div className="min-w-0 flex-1 leading-6">{children}</div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="shrink-0 rounded-lg p-1 transition hover:bg-white/10" aria-label="Dismiss message">
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
