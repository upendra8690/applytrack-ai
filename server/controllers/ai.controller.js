import AiInsight from '../models/AiInsight.js';
import User from '../models/User.js';
import { findOwnedApplication } from './application.controller.js';

const assistantOf = (req) => req.app.locals.ai;

export function getAiStatus(req, res) {
  const ai = assistantOf(req);
  res.json({ enabled: ai.enabled, model: ai.enabled ? ai.model : null });
}

// Saved results for one application, keyed by tool: { fit, "cover-letter", "interview-prep" }.
export async function listInsights(req, res) {
  const application = await findOwnedApplication(req.params.id, req.user.id);
  const insights = await AiInsight.find({ application: application._id, owner: req.user.id });
  res.json({ data: Object.fromEntries(insights.map((insight) => [insight.tool, insight])) });
}

export async function generateInsight(req, res) {
  const { id, tool } = req.params;
  const application = await findOwnedApplication(id, req.user.id);
  const profile = await User.findById(req.user.id).select('name education skills preferredRoles');

  const { model, result } = await assistantOf(req).run(tool, {
    application,
    profile,
    instructions: req.body?.instructions,
  });

  const insight = await AiInsight.findOneAndUpdate(
    { application: application._id, tool },
    { owner: req.user.id, application: application._id, tool, model, result },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.status(201).json(insight);
}

// Reads a job posting from a link or pasted text and returns application fields for the form.
// Nothing is saved: the user reviews the fields and saves them through the normal form.
export async function importJob(req, res) {
  const url = req.body.url?.trim() || undefined;
  const text = req.body.text?.trim() || undefined;
  res.json(await assistantOf(req).importJob({ url, text }));
}

// One copilot turn. The conversation is kept by the client and sent each time as plain text.
// The reply may include proposals, which the user confirms in the app before anything changes.
export async function copilot(req, res) {
  const { messages, timeZone } = req.body;
  const result = await assistantOf(req).copilot({ ownerId: req.user.id, messages, timeZone });
  res.json(result);
}
