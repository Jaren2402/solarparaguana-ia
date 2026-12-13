import mongoose from 'mongoose';
import { ROLE_VALUES } from '../../config/roles.js';

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    documentId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLE_VALUES, default: 'client', index: true },
    sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', default: null, index: true },
    phone: { type: String, default: '', trim: true },
    status: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'users' }
);

userSchema.index({ email: 1, status: 1 });
userSchema.index({ documentId: 1, status: 1 });
userSchema.index({ sectionId: 1, role: 1, status: 1 });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
