import { useEffect, useState } from 'react';
import { Target } from 'lucide-react';
import { getSkillMatch } from '../services/applicationService.js';
import Chip from './Chip.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import { Skeleton } from './Skeleton.jsx';

// Compares the skills in the user's profile with this job's title and description.
// This is keyword matching on whole words, not AI scoring, and the panel says so.
export default function SkillMatchPanel({ applicationId }) {
  const [request, setRequest] = useState({ id: null, result: null, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getSkillMatch(applicationId)
      .then((result) => {
        if (active) setRequest({ id: applicationId, result, error: '' });
      })
      .catch((error) => {
        if (active) setRequest({ id: applicationId, result: null, error: error.message });
      });
    return () => {
      active = false;
    };
  }, [applicationId, attempt]);

  function retry() {
    setRequest({ id: null, result: null, error: '' });
    setAttempt((value) => value + 1);
  }

  const current = request.id === applicationId ? request : null;

  return (
    <section aria-labelledby="skill-match-title" className="card p-6">
      <div className="flex items-center gap-2">
        <Target className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
        <h2 id="skill-match-title" className="text-base font-semibold text-slate-900 dark:text-white">
          Skill match
        </h2>
      </div>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Your profile skills compared with this job's title and description.
      </p>

      <div className="mt-5">
        {!current && <Skeleton className="h-24 w-full" />}
        {current?.error && <ErrorBanner message={current.error} onRetry={retry} />}
        {current?.result && <MatchResult result={current.result} />}
      </div>

      <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
        This is keyword matching on whole words. It is not AI, and it does not judge how well you would do in the role.
      </p>
    </section>
  );
}

function MatchResult({ result }) {
  const matched = result.matchedSkills ?? [];
  const missing = result.missingSkills ?? [];

  if (result.score === null || result.score === undefined) {
    return (
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {result.note || 'Add skills to your profile to see a match.'}
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-end justify-between gap-3">
          <p className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">{result.score}%</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {matched.length} of {matched.length + missing.length} of your skills mentioned
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Skill match score"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={result.score}
          className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        >
          <div className="h-full rounded-full bg-brand-500 transition-all duration-500 motion-reduce:transition-none" style={{ width: `${result.score}%` }} />
        </div>
      </div>

      {result.note && <p className="text-sm text-slate-600 dark:text-slate-300">{result.note}</p>}

      <div>
        <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">Mentioned in this job</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {matched.length > 0 ? (
            matched.map((skill) => (
              <Chip key={skill} tone="success">
                {skill}
              </Chip>
            ))
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">None of your listed skills appear here.</p>
          )}
        </div>
      </div>

      {missing.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Your skills not mentioned
          </h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {missing.map((skill) => (
              <Chip key={skill}>{skill}</Chip>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
