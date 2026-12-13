import mongoose from 'mongoose';
import { INTERVIEW_OUTCOMES, INTERVIEW_TYPES } from '../utils/constants.js';
import { toClientJson } from '../utils/jsonTransform.js';

// An interview belongs to one application. Its owner is found through that application,
// so the owner is not copied here (that would be duplicate data that could fall out of step).
const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      required: [true, 'Application is required'],
    },
    scheduledAt: { type: Date, required: [true, 'Interview date and time are required'] },
    interviewType: { type: String, enum: INTERVIEW_TYPES, default: 'Video' },
    meetingLink: { type: String, trim: true, default: '', maxlength: 500 },
    prepNotes: { type: String, trim: true, default: '', maxlength: 5000 },
    outcome: { type: String, enum: INTERVIEW_OUTCOMES, default: 'Pending' },
  },
  { timestamps: true }
);

interviewSchema.index({ application: 1, scheduledAt: 1 });

interviewSchema.set('toJSON', { transform: toClientJson });

export default mongoose.model('Interview', interviewSchema);
