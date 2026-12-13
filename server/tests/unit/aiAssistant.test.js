import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildPrompt, createAiAssistant } from '../../utils/aiAssistant.js';

const context = {
  application: { companyName: 'Acme', jobTitle: 'Backend Engineer', jobDescription: 'Node.js and MongoDB', location: 'Remote' },
  profile: { name: 'Asha', education: 'B.Tech', skills: ['Node.js', 'React'], preferredRoles: ['Backend'] },
};

// A stand-in for the Anthropic client. It records the request and returns a canned response.
function fakeClient(response) {
  const calls = [];
  return {
    calls,
    beta: { messages: { parse: async (params) => { calls.push(params); return response; } } },
  };
}

describe('AI assistant', () => {
  it('is switched off without an API key and explains how to switch it on', async () => {
    const ai = createAiAssistant({ apiKey: '' });
    assert.equal(ai.enabled, false);
    await assert.rejects(ai.run('fit', context), (error) => error.statusCode === 503 && /ANTHROPIC_API_KEY/.test(error.message));
  });

  it('puts the job and the profile into the prompt, marked as data', () => {
    const prompt = buildPrompt('fit', { ...context, instructions: 'Focus on backend' });
    assert.match(prompt, /<job>[\s\S]*Company: Acme[\s\S]*Node\.js and MongoDB[\s\S]*<\/job>/);
    assert.match(prompt, /<candidate>[\s\S]*Skills: Node\.js, React[\s\S]*<\/candidate>/);
    assert.match(prompt, /Extra requests from the candidate: Focus on backend/);
  });

  it('sends a structured-output request with the default model, effort and refusal fallback', async () => {
    const client = fakeClient({
      stop_reason: 'end_turn',
      model: 'claude-opus-5-5',
      parsed_output: { score: 140, verdict: 'Strong', strengths: ['a'], gaps: [], suggestions: ['b'], keywordsToAdd: [] },
    });
    const ai = createAiAssistant({ client });
    const { model, result } = await ai.run('fit', context);

    const [params] = client.calls;
    assert.equal(params.model, 'claude-opus-5-5');
    assert.equal(params.output_config.effort, 'medium');
    assert.equal(params.output_config.format.type, 'json_schema');
    assert.equal(params.fallbacks, 'default');
    assert.deepEqual(params.betas, ['server-side-fallback-2026-07-01']);
    assert.equal(model, 'claude-opus-5-5');
    assert.equal(result.score, 100, 'scores are clamped to 0-100');
  });

  it('reports a refusal and an incomplete answer as clear errors', async () => {
    const refused = createAiAssistant({ client: fakeClient({ stop_reason: 'refusal', parsed_output: null }) });
    await assert.rejects(refused.run('fit', context), (error) => error.statusCode === 422);

    const cut = createAiAssistant({ client: fakeClient({ stop_reason: 'max_tokens', parsed_output: null }) });
    await assert.rejects(cut.run('cover-letter', context), (error) => error.statusCode === 502);
  });
});
