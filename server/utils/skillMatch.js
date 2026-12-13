// A rule-based "skill match". It is keyword matching, not machine learning:
// the score is the share of the user's listed skills that appear in the job title or description.

// Lower-cases text and turns punctuation into spaces, so "Node.js" and "node js" compare equal.
// "+" and "#" are kept so "C++" and "C#" stay distinct.
const normalise = (text) => String(text).toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').trim();

export function scoreSkillMatch(skills = [], jobText = '') {
  const listed = new Map();
  for (const skill of skills) {
    const key = normalise(skill);
    if (key && !listed.has(key)) listed.set(key, String(skill).trim());
  }

  if (listed.size === 0) {
    return {
      score: null,
      matchedSkills: [],
      missingSkills: [],
      note: 'Add skills to your profile to see a match score.',
    };
  }

  // Padding with spaces makes "java" match only the whole word, never "javascript".
  const haystack = ` ${normalise(jobText)} `;
  const matchedSkills = [];
  const missingSkills = [];
  for (const [key, label] of listed) {
    (haystack.includes(` ${key} `) ? matchedSkills : missingSkills).push(label);
  }

  return {
    score: Math.round((matchedSkills.length / listed.size) * 100),
    matchedSkills,
    missingSkills,
    note: 'Keyword match: the share of your profile skills that appear in the job title or description.',
  };
}
