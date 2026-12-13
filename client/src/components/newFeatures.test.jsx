import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fileNameFrom } from '../services/exportService.js';
import { FitResult } from './AiAssistantPanel.jsx';
import { matchesQuery } from '../utils/search.js';
import StatusTimeline from './StatusTimeline.jsx';

describe('command palette matching', () => {
  it('matches every typed word in any order, ignoring case', () => {
    expect(matchesQuery('New application', 'app new')).toBe(true);
    expect(matchesQuery('Export applications to CSV', 'CSV')).toBe(true);
    expect(matchesQuery('Go to Board', 'board interviews')).toBe(false);
  });

  it('matches everything when nothing is typed', () => {
    expect(matchesQuery('Go to Profile', '')).toBe(true);
  });
});

describe('download file names', () => {
  it('reads quoted and unquoted names from Content-Disposition', () => {
    expect(fileNameFrom('attachment; filename="report.csv"', 'x.csv')).toBe('report.csv');
    expect(fileNameFrom('attachment; filename=applytrack-applications-2026-12-13.csv', 'x.csv')).toBe(
      'applytrack-applications-2026-12-13.csv'
    );
  });

  it('falls back when the header is missing', () => {
    expect(fileNameFrom(undefined, 'fallback.ics')).toBe('fallback.ics');
  });
});

describe('AI fit result', () => {
  it('shows the score, verdict and each list', () => {
    render(
      <FitResult
        result={{
          score: 82,
          verdict: 'A strong match for the backend work.',
          strengths: ['Node.js experience'],
          gaps: ['No Kubernetes'],
          suggestions: ['Mention your API project'],
          keywordsToAdd: ['REST'],
        }}
      />
    );
    expect(screen.getByText('82')).toBeTruthy();
    expect(screen.getByText('A strong match for the backend work.')).toBeTruthy();
    expect(screen.getByText('Node.js experience')).toBeTruthy();
    expect(screen.getByText('No Kubernetes')).toBeTruthy();
    expect(screen.getByText('REST')).toBeTruthy();
  });
});

describe('status timeline', () => {
  it('lists changes newest first and marks the current status', () => {
    render(
      <StatusTimeline
        history={[
          { status: 'Applied', changedAt: '2026-12-01T10:00:00Z' },
          { status: 'Interview', changedAt: '2026-12-05T10:00:00Z' },
        ]}
      />
    );
    const items = screen.getAllByRole('listitem');
    expect(items[0].textContent).toContain('Interview');
    expect(items[0].textContent).toContain('current');
    expect(items[1].textContent).toContain('Applied');
  });

  it('renders nothing when there is no history', () => {
    const { container } = render(<StatusTimeline history={[]} />);
    expect(container.innerHTML).toBe('');
  });
});
