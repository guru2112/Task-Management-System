import mongoose, { Schema, Document, Model } from 'mongoose';

// Embedded file metadata & binary content (new format). Legacy entries may still be raw string URLs.
export interface ITaskFile {
  _id?: mongoose.Types.ObjectId;
  filename: string;
  contentType: string;
  size: number;
  data: Buffer;
  uploadedAt: Date;
  uploadedBy: mongoose.Types.ObjectId;
}

export interface ITask extends Document {
  title: string;
  description: string;
  category: 'email-writing' | 'content-creation' | 'technical-writing' | 'design-graphics' | 'data-analysis' | 'communication' | 'digital-marketing' | 'media-editing';
  status: 'pending' | 'in-progress' | 'submitted' | 'completed';
  priority: 'low' | 'medium' | 'high';
  // Can contain either legacy string URLs or embedded file objects.
  submissionFiles?: (ITaskFile | string)[];
  assignedTo: mongoose.Types.ObjectId; // Reference to User
  createdBy: mongoose.Types.ObjectId; // Reference to Admin
  dueDate?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Task description is required'],
      trim: true
    },
    category: {
      type: String,
      enum: ['email-writing', 'content-creation', 'technical-writing', 'design-graphics', 'data-analysis', 'communication', 'digital-marketing', 'media-editing'],
      required: [true, 'Task category is required']
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'submitted', 'completed'],
      default: 'pending'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    submissionFiles: [{ type: Schema.Types.Mixed }],
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must be assigned to a user']
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
      required: [true, 'Task must have a creator']
    },
    dueDate: {
      type: Date
    },
    completedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Indexes for performance
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ assignedTo: 1, category: 1 });
taskSchema.index({ createdBy: 1 });
taskSchema.index({ dueDate: 1 });

// Force model recreation if schema changed (Next.js hot reload safety)
if (mongoose.models.Task) {
  try { mongoose.deleteModel('Task'); } catch {}
}
const Task: Model<ITask> = mongoose.model<ITask>('Task', taskSchema);

export default Task;
