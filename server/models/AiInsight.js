import mongoose from 'mongoose';
import { AI_TOOLS } from '../utils/constants.js';
import { toClientJson } from '../utils/jsonTransform.js';

// The latest AI result of each kind for one application. Results are saved so the user can come
// back to them without paying for a new request. Generating again replaces the saved result.
const aiInsightSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'JobApplication', required: true },
    tool: { type: String, enum: AI_TOOLS, required: true },
    model: { type: String, required: true },
    result: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

aiInsightSchema.index({ application: 1, tool: 1 }, { unique: true });
aiInsightSchema.index({ owner: 1 });

aiInsightSchema.set('toJSON', { transform: toClientJson });

export default mongoose.model('AiInsight', aiInsightSchema);
