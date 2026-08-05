import { BrainCircuit, CircleCheck, FileUp, Sparkles } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

import { useInterview } from "../../context/InterviewContext";

const steps = [
  { path: "/", label: "Set up", icon: FileUp },
  { path: "/interview", label: "Interview", icon: BrainCircuit },
  { path: "/results", label: "Results", icon: CircleCheck },
];

export default function AppLayout({ children }) {
  const location = useLocation();
  const { interviewStarted, interviewFinished } = useInterview();

  const isAvailable = (path) => {
    if (path === "/") return true;
    if (path === "/interview") return interviewStarted && !interviewFinished;
    return interviewFinished;
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <NavLink to="/" className="flex items-center gap-3" aria-label="IntervAI home">
            <span className="grid size-10 place-items-center rounded-xl bg-brand text-white shadow-md shadow-brand/20">
              <Sparkles size={20} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg font-black tracking-[-0.03em] text-ink">IntervAI</span>
              <span className="hidden text-[0.68rem] font-semibold tracking-[0.12em] text-muted uppercase sm:block">
                Adaptive interviews
              </span>
            </span>
          </NavLink>

          <nav aria-label="Interview progress" className="flex items-center gap-1 rounded-full border border-line bg-white p-1">
            {steps.map(({ path, label, icon: Icon }) => {
              const available = isAvailable(path);
              const active = location.pathname === path;

              return available ? (
                <NavLink
                  key={path}
                  to={path}
                  className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold transition sm:px-4 ${
                    active ? "bg-brand text-white" : "text-muted hover:bg-brand-soft hover:text-brand-dark"
                  }`}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                </NavLink>
              ) : (
                <span
                  key={path}
                  className="flex cursor-not-allowed items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-muted/45 sm:px-4"
                  aria-disabled="true"
                >
                  <Icon size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                </span>
              );
            })}
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>IntervAI · Adaptive, evidence-based technical interviews.</p>
        <p>Your recording is sent only when you choose to transcribe it.</p>
      </footer>
    </div>
  );
}
