import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true, index: true },
    number: { type: Number, required: true, min: 1, max: 8 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    objective: { type: String, default: '', trim: true, maxlength: 1000 },
    dueDate: { type: Date, default: null },
    weight: { type: Number, min: 0, max: 100, default: 20 },
    projectState: {
      type: String,
      enum: ['draft', 'active', 'closed'],
      default: 'active',
      index: true,
    },
    status: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'projects' }
);

projectSchema.index({ teacherId: 1, sectionId: 1, number: 1 }, { unique: true });
projectSchema.index({ sectionId: 1, projectState: 1, status: 1 });

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
