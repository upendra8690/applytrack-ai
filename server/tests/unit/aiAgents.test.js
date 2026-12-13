import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cleanImportedJob, importJobPosting, runCopilot } from '../../utils/aiAgents.js';

// A stand-in for the Anthropic client's tool runner. "script" receives the request params and can call
// tools' run() functions the way the real runner would, then returns the final message.
function fakeRunner(script) {
  const calls = [];
  return {
    calls,
    beta: {
      messages: {
        toolRunner: async (params) => {
          calls.push(params);
          return script(params);
        },
      },
    },
  };
}

const tool = (params, name) => params.tools.find((item) => item.name === name);
const JOB = {
  found: true,
  problem: '',
  companyName: 'Lumen Analytics',
  jobTitle: 'Full-stack Developer',
  location: 'Remote',
  employmentType: 'Full-time',
  jobDescription: 'Build React and Node.js features.',
  salaryMin: 2800000,
  salaryMax: 2200000,
  salaryCurrency: 'INR',
  recruiterName: 'Priya Nair',
  recruiterEmail: 'not-an-email',
};

describe('job import agent', () => {
  it('reads a link with web_fetch and returns cleaned form fields', async () => {
    const client = fakeRunner(async (params) => {
      await tool(params, 'submit_job').run(JOB);
      return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Imported.' }] };
    });
    const { application } = await importJobPosting(client, 'claude-opus-5-5', { url: 'https://jobs.example.com/42' });

    const [params] = client.calls;
    assert.equal(params.tools[0].type, 'web_fetch_20260209');
    assert.equal(params.tools[0].max_uses, 2);
    assert.equal(tool(params, 'submit_job').strict, true);
    assert.equal(params.output_config.effort, 'low');
    assert.equal(params.fallbacks, 'default');
    assert.ok(params.messages[0].content.endsWith('\n\nhttps://jobs.example.com/42'), 'the link is passed to the model');

    assert.equal(application.companyName, 'Lumen Analytics');
    assert.equal(application.jobUrl, 'https://jobs.example.com/42');
    assert.deepEqual(application.salary, { min: 2200000, max: 2800000, currency: 'INR' }, 'min and max are put in order');
    assert.equal(application.recruiter.email, '', 'an invalid email is dropped');
  });

  it('does not offer web_fetch for pasted text', async () => {
    const client = fakeRunner(async (params) => {
      await tool(params, 'submit_job').run(JOB);
      return { stop_reason: 'end_turn', content: [] };
    });
    await importJobPosting(client, 'claude-opus-5-5', { text: 'We are hiring a Full-stack Developer at Lumen Analytics.' });
    assert.deepEqual(client.calls[0].tools.map((item) => item.name), ['submit_job']);
    assert.match(client.calls[0].messages[0].content, /<posting>/);
  });

  it('explains when a page cannot be read or is not a job posting', async () => {
    const nothing = fakeRunner(async () => ({ stop_reason: 'end_turn', content: [] }));
    await assert.rejects(
      importJobPosting(nothing, 'm', { url: 'https://www.linkedin.com/jobs/view/1' }),
      (error) => error.statusCode === 422 && /sign-in/.test(error.message)
    );

    const notAJob = fakeRunner(async (params) => {
      await tool(params, 'submit_job').run({ ...JOB, found: false, problem: 'it is a news article', companyName: '' });
      return { stop_reason: 'end_turn', content: [] };
    });
    await assert.rejects(
      importJobPosting(notAJob, 'm', { text: 'x'.repeat(60) }),
      (error) => error.statusCode === 422 && /news article/.test(error.message)
    );

    const refused = fakeRunner(async () => ({ stop_reason: 'refusal', content: [] }));
    await assert.rejects(importJobPosting(refused, 'm', { text: 'x'.repeat(60) }), (error) => error.statusCode === 422);
  });

  it('clips long values to the limits the API accepts', () => {
    const cleaned = cleanImportedJob({ ...JOB, companyName: 'A'.repeat(500), jobDescription: 'B'.repeat(9000), employmentType: '' });
    assert.equal(cleaned.companyName.length, 120);
    assert.equal(cleaned.jobDescription.length, 5000);
    assert.equal(cleaned.employmentType, 'Full-time');
  });
});

describe('copilot agent', () => {
  it('adds today\'s date and time zone to the latest message only, and returns the reply text', async () => {
    const client = fakeRunner(async () => ({ stop_reason: 'end_turn', content: [{ type: 'text', text: 'You have 2 follow-ups.' }] }));
    const result = await runCopilot(client, 'claude-opus-5-5', {
      ownerId: '000000000000000000000000',
      timeZone: 'Asia/Kolkata',
      now: new Date('2026-12-13T10:00:00Z'),
      messages: [
        { role: 'user', content: 'Hi' },
        { role: 'assistant', content: 'Hello!' },
        { role: 'user', content: 'What should I follow up on?' },
      ],
    });

    const [params] = client.calls;
    assert.equal(params.messages[0].content, 'Hi');
    // 10:00 UTC is 15:30 in India, so the model sees the user's local time.
    assert.match(
      params.messages[2].content,
      /^\[Context from the app: now is Sunday, 13 December 2026 at 15:30 in the time zone Asia\/Kolkata\.\]/
    );
    assert.match(params.messages[2].content, /What should I follow up on\?$/);
    assert.equal(params.output_config.effort, 'medium');
    assert.equal(params.max_iterations, 8);
    assert.deepEqual(
      params.tools.map((item) => item.name),
      ['list_applications', 'get_application', 'list_interviews', 'get_pipeline_summary', 'propose_update_status', 'propose_schedule_interview']
    );
    assert.deepEqual(result, { reply: 'You have 2 follow-ups.', proposals: [] });
  });

  it('gives a clear message when the step limit is reached', async () => {
    const client = fakeRunner(async () => ({ stop_reason: 'tool_use', content: [] }));
    const { reply } = await runCopilot(client, 'm', { ownerId: '000000000000000000000000', messages: [{ role: 'user', content: 'Hi' }] });
    assert.match(reply, /more steps/);
  });
});
