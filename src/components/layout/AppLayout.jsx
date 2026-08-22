import { AudioLines, BrainCircuit, CircleCheck, FileUp, ShieldCheck } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

import { useInterview } from "../../context/InterviewContext";

const steps = [
  { path: "/", label: "Prepare", icon: FileUp },
  { path: "/interview", label: "Interview", icon: BrainCircuit },
  { path: "/results", label: "Insights", icon: CircleCheck },
];

export default function AppLayout({ children }) {
  const location = useLocation();
  const { candidateName, interviewStarted, interviewFinished } = useInterview();

  const isAvailable = (path) => {
    if (path === "/") return true;
    if (path === "/interview") return interviewStarted && !interviewFinished;
    return interviewFinished;
  };

  return (
    <div className="app-background flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line/65 bg-canvas/80 backdrop-blur-2xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <NavLink to="/" className="flex shrink-0 items-center gap-3" aria-label="IntervAI home">
            <span className="grid size-11 place-items-center rounded-2xl border border-brand/35 bg-brand-soft text-brand shadow-lg shadow-brand/10">
              <AudioLines size={23} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[1.12rem] font-black tracking-[-0.05em] text-ink">
                Interv<span className="text-brand">AI</span>
              </span>
              <span className="hidden text-[0.62rem] font-semibold tracking-[0.15em] text-muted uppercase sm:block">
                Interview intelligence
              </span>
            </span>
          </NavLink>

          <nav aria-label="Interview progress" className="flex items-center gap-1 rounded-2xl border border-line/80 bg-surface/85 p-1">
            {steps.map(({ path, label, icon: Icon }) => {
              const available = isAvailable(path);
              const active = location.pathname === path;
              const className = `flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:px-4 ${
                active
                  ? "bg-brand-soft text-brand-dark shadow-sm"
                  : "text-muted hover:bg-white/5 hover:text-ink"
              }`;

              return available ? (
                <NavLink key={path} to={path} className={className}>
                  <Icon size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                </NavLink>
              ) : (
                <span key={path} className="flex cursor-not-allowed items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-muted/35 sm:px-4" aria-disabled="true">
                  <Icon size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                </span>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <span className="status-dot" aria-hidden="true" />
            <span className="text-xs font-semibold text-muted">
              {interviewStarted && !interviewFinished
                ? `${candidateName || "Candidate"} · live session`
                : "Ready when you are"}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mx-auto flex w-full max-w-7xl flex-col gap-3 border-t border-line/50 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>IntervAI · Technical interviews with context, clarity, and control.</p>
        <p className="flex items-center gap-2">
          <ShieldCheck size={15} className="text-accent" aria-hidden="true" />
          Audio is uploaded only when you choose to transcribe.
        </p>
      </footer>
    </div>
  );
}
