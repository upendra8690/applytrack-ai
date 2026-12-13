import mongoose from 'mongoose';
import { toClientJson } from '../utils/jsonTransform.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // creates a unique index, so two accounts can never share an email
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email format is invalid'],
    },
    // Only the bcrypt hash is stored. select: false keeps it out of every normal query.
    password: { type: String, required: [true, 'Password is required'], select: false },
    // Session version. Every token records the version it was issued with; raising this number
    // (password change, "sign out other devices") makes all older tokens invalid at once.
    tokenVersion: { type: Number, default: 0, select: false },
    education: { type: String, trim: true, default: '', maxlength: 200 },
    skills: {
      type: [{ type: String, trim: true, maxlength: 40 }],
      default: [],
      validate: [(list) => list.length <= 30, 'A maximum of 30 skills is allowed'],
    },
    resumeUrl: { type: String, trim: true, default: '', maxlength: 500 },
    preferredRoles: {
      type: [{ type: String, trim: true, maxlength: 80 }],
      default: [],
      validate: [(list) => list.length <= 10, 'A maximum of 10 preferred roles is allowed'],
    },
  },
  { timestamps: true }
);

userSchema.set('toJSON', { transform: toClientJson });

export default mongoose.model('User', userSchema);
