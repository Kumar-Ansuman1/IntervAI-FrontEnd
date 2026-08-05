export const SCORE_FIELDS = [
  ["correctness_score", "Correctness"],
  ["completeness_score", "Completeness"],
  ["clarity_score", "Clarity"],
  ["practical_understanding_score", "Practical understanding"],
];

export function calculateAnswerScore(analysis = {}) {
  const total = SCORE_FIELDS.reduce((sum, [key]) => sum + Number(analysis[key] || 0), 0);
  return Math.round((total / SCORE_FIELDS.length) * 10) / 10;
}

export function calculateInterviewScore(history = []) {
  if (!history.length) return 0;
  const total = history.reduce((sum, item) => sum + Number(item.overallScore || 0), 0);
  return Math.round((total / history.length) * 10) / 10;
}

export function uniqueItems(items = []) {
  return [...new Set(items.filter(Boolean))];
}

export function humanize(value = "") {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
