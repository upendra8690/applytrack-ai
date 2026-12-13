import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { scoreSkillMatch } from '../../utils/skillMatch.js';

describe('scoreSkillMatch (keyword match)', () => {
  it('scores the share of listed skills that appear in the job text', () => {
    const result = scoreSkillMatch(
      ['React', 'Node.js', 'Docker', 'Machine Learning'],
      'We need react and node js experience with machine learning'
    );
    assert.equal(result.score, 75);
    assert.deepEqual(result.matchedSkills, ['React', 'Node.js', 'Machine Learning']);
    assert.deepEqual(result.missingSkills, ['Docker']);
  });

  it('matches whole words only', () => {
    const result = scoreSkillMatch(['Java'], 'Experience with JavaScript required');
    assert.equal(result.score, 0);
  });

  it('ignores case and punctuation', () => {
    const result = scoreSkillMatch(['node.js', 'C++'], 'NODE JS and c++ developer');
    assert.equal(result.score, 100);
  });

  it('explains what to do when the profile has no skills', () => {
    const result = scoreSkillMatch([], 'Any job');
    assert.equal(result.score, null);
    assert.match(result.note, /Add skills/);
  });

  it('ignores duplicate and blank skills', () => {
    const result = scoreSkillMatch(['React', 'react', '   ', 'Docker'], 'react docker');
    assert.equal(result.score, 100);
    assert.equal(result.matchedSkills.length, 2);
  });
});
