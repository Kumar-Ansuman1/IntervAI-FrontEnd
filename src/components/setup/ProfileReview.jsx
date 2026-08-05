import { Check, PencilLine, RotateCcw, Sparkles } from "lucide-react";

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
        Candidate profile extracted. Review the name and choose the skills you want IntervAI to evaluate.
      </Alert>

      <div>
        <label htmlFor="candidate-name" className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
          <PencilLine size={16} aria-hidden="true" /> Candidate name
        </label>
        <input
          id="candidate-name"
          className="field"
          value={candidateName}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Candidate name"
          autoComplete="name"
        />
      </div>

      <fieldset>
        <legend className="mb-1 flex items-center gap-2 text-sm font-bold text-ink">
          <Sparkles size={16} aria-hidden="true" /> Skills to evaluate
        </legend>
        <p className="mb-3 text-sm text-muted">Select at least one skill. The interview adapts separately across your choices.</p>

        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => {
              const selected = selectedSkills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleSkill(skill)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-bold transition ${
                    selected
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-white text-muted hover:border-brand/40 hover:text-brand-dark"
                  }`}
                >
                  {selected && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                  {skill}
                </button>
              );
            })}
          </div>
        ) : (
          <Alert variant="info">No technical skills were extracted. Try a clearer résumé PDF.</Alert>
        )}
      </fieldset>

      <button type="button" onClick={onReplaceResume} className="button-ghost px-0">
        <RotateCcw size={16} aria-hidden="true" /> Upload a different résumé
      </button>
    </div>
  );
}
