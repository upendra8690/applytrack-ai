import mongoose from 'mongoose';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES, SALARY_CURRENCIES } from '../utils/constants.js';
import { toClientJson } from '../utils/jsonTransform.js';

const { Schema } = mongoose;

// Small embedded documents. They have no _id of their own, because they belong to one application.
const salarySchema = new Schema(
  {
    min: { type: Number, min: [0, 'Minimum salary cannot be negative'], default: null },
    max: { type: Number, min: [0, 'Maximum salary cannot be negative'], default: null },
    currency: { type: String, enum: SALARY_CURRENCIES, default: 'INR' },
  },
  { _id: false }
);

const recruiterSchema = new Schema(
  {
    name: { type: String, trim: true, default: '', maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 254 },
    phone: { type: String, trim: true, default: '', maxlength: 30 },
  },
  { _id: false }
);

// One entry each time the status changes. The server writes these; clients cannot.
// The history makes conversion rates exact: an application that reached Interview and was later
// rejected still counts as having reached the interview stage.
const statusChangeSchema = new Schema(
  {
    status: { type: String, enum: APPLICATION_STATUSES, required: true },
    changedAt: { type: Date, required: true },
  },
  { _id: false }
);

const MAX_HISTORY = 50;

const jobApplicationSchema = new Schema(
  {
    // The owner is the user who created the record. Every query filters on it.
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: [true, 'Owner is required'] },
    companyName: { type: String, required: [true, 'Company name is required'], trim: true, maxlength: 120 },
    jobTitle: { type: String, required: [true, 'Job title is required'], trim: true, maxlength: 120 },
    jobDescription: { type: String, trim: true, default: '', maxlength: 5000 },
    location: { type: String, trim: true, default: '', maxlength: 120 },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, default: 'Full-time' },
    salary: { type: salarySchema, default: () => ({}) },
    appliedDate: { type: Date, default: null },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'Wishlist' },
    recruiter: { type: recruiterSchema, default: () => ({}) },
    jobUrl: { type: String, trim: true, default: '', maxlength: 500 },
    statusHistory: { type: [statusChangeSchema], default: [] },
  },
  { timestamps: true }
);

// Records a status change whenever the status is new or different. Runs before validation,
// so it covers every save path (create and update) in one place.
jobApplicationSchema.pre('validate', function recordStatusChange() {
  if (!this.isNew && !this.isModified('status')) return;
  const last = this.statusHistory.at(-1);
  if (last?.status === this.status) return;
  this.statusHistory.push({ status: this.status, changedAt: new Date() });
  if (this.statusHistory.length > MAX_HISTORY) {
    this.statusHistory.splice(0, this.statusHistory.length - MAX_HISTORY);
  }
});

// Compound indexes match the most common queries: "my applications with this status" and "my newest applications".
jobApplicationSchema.index({ owner: 1, status: 1 });
jobApplicationSchema.index({ owner: 1, appliedDate: -1 });

jobApplicationSchema.set('toJSON', { transform: toClientJson });

export default mongoose.model('JobApplication', jobApplicationSchema);
