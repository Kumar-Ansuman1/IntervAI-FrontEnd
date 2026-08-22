import { BriefcaseBusiness, Check, Code2, PencilLine, RotateCcw, Sparkles } from "lucide-react";

import Alert from "../common/Alert";

export default function ProfileReview({
  resumeData,
  candidateName,
  selectedSkills,
  onNameChange,
  onSkillsChange,
  onReplaceResume,
}) {
  const skills = resumeData?.skills || [];
  const projectCount = resumeData?.projects?.length || 0;
  const experienceCount = resumeData?.experience?.length || 0;

  const toggleSkill = (skill) => {
    onSkillsChange(
      selectedSkills.includes(skill)
        ? selectedSkills.filter((selected) => selected !== skill)
        : [...selectedSkills, skill],
    );
  };

  return (
    <div className="space-y-6">
      <Alert variant="success">
        Profile extracted. Review your details and choose the skills you want to practice.
      </Alert>

      <div>
        <label htmlFor="candidate-name" className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
          <PencilLine size={16} className="text-brand" aria-hidden="true" /> Your name
        </label>
        <input
          id="candidate-name"
          className="field"
          value={candidateName}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="How should we address you?"
          autoComplete="name"
        />
      </div>

      {(projectCount > 0 || experienceCount > 0) && (
        <div className="grid grid-cols-2 gap-3">
          <div className="metric-card p-3.5">
            <Code2 size={17} className="text-accent" aria-hidden="true" />
            <p className="mt-2 text-lg font-black text-ink">{projectCount}</p>
            <p className="text-xs text-muted">Projects detected</p>
          </div>
          <div className="metric-card p-3.5">
            <BriefcaseBusiness size={17} className="text-brand" aria-hidden="true" />
            <p className="mt-2 text-lg font-black text-ink">{experienceCount}</p>
            <p className="text-xs text-muted">Experience entries</p>
          </div>
        </div>
      )}

      <fieldset>
        <legend className="mb-1 flex items-center gap-2 text-sm font-bold text-ink">
          <Sparkles size={16} className="text-brand" aria-hidden="true" /> Skills to explore
        </legend>
        <p className="mb-3 text-xs leading-5 text-muted">
          Select at least one. Your interview will adapt across the skills you choose.
        </p>

        {skills.length ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => {
              const selected = selectedSkills.includes(skill);

              return (
                <button
                  key={skill}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleSkill(skill)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                    selected
                      ? "border-brand/55 bg-brand-soft text-brand-dark"
                      : "border-line bg-canvas/50 text-muted hover:border-brand/45 hover:text-ink"
                  }`}
                >
                  {selected && <Check size={13} strokeWidth={3} className="text-accent" aria-hidden="true" />}
                  {skill}
                </button>
              );
            })}
          </div>
        ) : (
          <Alert variant="info">No technical skills were extracted. Try uploading a clearer resume PDF.</Alert>
        )}
      </fieldset>

      <button type="button" onClick={onReplaceResume} className="button-ghost min-h-9 px-0 text-xs">
        <RotateCcw size={15} aria-hidden="true" /> Use a different resume
      </button>
    </div>
  );
}
