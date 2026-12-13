import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseChatText, splitBold, trimHistory } from '../utils/chatText.js';

vi.mock('../services/aiService.js', () => ({
  getAiStatus: vi.fn(async () => ({ enabled: true, model: 'claude-opus-5-5' })),
  askCopilot: vi.fn(),
  importJob: vi.fn(),
}));
vi.mock('../services/applicationService.js', () => ({ updateApplication: vi.fn(async () => ({})) }));
vi.mock('../services/interviewService.js', () => ({ createInterview: vi.fn(async () => ({})) }));
vi.mock('../hooks/useAuth.js', () => ({ useAuth: () => ({ user: { name: 'Alex Morgan' } }) }));

const { askCopilot, importJob } = await import('../services/aiService.js');
const { updateApplication } = await import('../services/applicationService.js');
const { default: CopilotPanel, ChatText } = await import('./CopilotPanel.jsx');
const { default: ImportJobCard } = await import('./ImportJobCard.jsx');

beforeEach(() => {
  vi.clearAllMocks();
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
});

describe('chat text helpers', () => {
  it('splits paragraphs and bullet lists, and drops heading marks', () => {
    expect(parseChatText('## Plan\nFirst line\nsecond line\n\n- one\n* two\n1. three\n\nEnd')).toEqual([
      { type: 'p', text: 'Plan First line second line' },
      { type: 'ul', items: ['one', 'two', 'three'] },
      { type: 'p', text: 'End' },
    ]);
  });

  it('finds bold spans', () => {
    expect(splitBold('Follow up with **Lumen** today')).toEqual([
      { bold: false, text: 'Follow up with ' },
      { bold: true, text: 'Lumen' },
      { bold: false, text: ' today' },
    ]);
  });

  it('keeps the newest turns within the API limits and starts with a user turn', () => {
    const turns = Array.from({ length: 25 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `turn ${i}` }));
    const kept = trimHistory(turns);
    expect(kept.length).toBeLessThanOrEqual(20);
    expect(kept[0].role).toBe('user');
    expect(kept.at(-1).content).toBe('turn 24');
    expect(trimHistory([{ role: 'user', content: 'x'.repeat(5000) }])[0].content.length).toBe(4000);
  });

  it('renders HTML in a reply as plain text, never as markup', () => {
    const { container } = render(<ChatText text={'<img src=x onerror="alert(1)"> **hi**'} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror="alert(1)">');
    expect(container.querySelector('strong').textContent).toBe('hi');
  });
});

describe('copilot panel', () => {
  it('sends a suggestion, shows the reply and applies a proposal only after Confirm', async () => {
    askCopilot.mockResolvedValueOnce({
      reply: 'Lumen replied, so it is time to move it on.',
      proposals: [
        {
          id: 'p1',
          type: 'update_status',
          applicationId: 'app1',
          companyName: 'Lumen Analytics',
          jobTitle: 'Full-stack Developer',
          fromStatus: 'Assessment',
          status: 'Interview',
          reason: 'They invited you to a technical round.',
        },
      ],
    });
    render(<CopilotPanel open onClose={() => {}} />);

    fireEvent.click(await screen.findByText('What should I follow up on this week?'));
    expect(await screen.findByText('Lumen replied, so it is time to move it on.')).toBeTruthy();
    const [history, timeZone] = askCopilot.mock.calls[0];
    expect(history).toEqual([{ role: 'user', content: 'What should I follow up on this week?' }]);
    expect(typeof timeZone).toBe('string');

    expect(updateApplication).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /confirm/i }));
    await waitFor(() => expect(updateApplication).toHaveBeenCalledWith('app1', { status: 'Interview' }));
    expect(await screen.findByText(/Done: moved Full-stack Developer at Lumen Analytics from Assessment to Interview/)).toBeTruthy();
  });

  it('puts the message back when the request fails', async () => {
    askCopilot.mockRejectedValueOnce(new Error('The AI service is busy.'));
    render(<CopilotPanel open onClose={() => {}} />);
    const box = await screen.findByLabelText('Message the copilot');
    fireEvent.change(box, { target: { value: 'Help me prepare' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(await screen.findByText('The AI service is busy.')).toBeTruthy();
    expect(box.value).toBe('Help me prepare');
  });
});

describe('import job card', () => {
  it('checks the link, then passes the imported fields to the form', async () => {
    importJob.mockResolvedValueOnce({ companyName: 'Kestrel AI', jobTitle: 'Frontend Engineer' });
    const onImported = vi.fn();
    render(<ImportJobCard onImported={onImported} />);

    const input = await screen.findByLabelText('Job posting link');
    fireEvent.change(input, { target: { value: 'not a link' } });
    fireEvent.click(screen.getByRole('button', { name: /import/i }));
    expect(await screen.findByText(/full link/)).toBeTruthy();
    expect(importJob).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'https://careers.example.com/jobs/42' } });
    fireEvent.click(screen.getByRole('button', { name: /import/i }));
    await waitFor(() => expect(onImported).toHaveBeenCalledWith({ companyName: 'Kestrel AI', jobTitle: 'Frontend Engineer' }));
    expect(importJob).toHaveBeenCalledWith({ url: 'https://careers.example.com/jobs/42' });
  });
});
