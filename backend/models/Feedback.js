const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeacherAssignment',
      required: true,
    },
    feedbackWindow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FeedbackWindow',
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Unique constraint: one feedback per student per assignment
feedbackSchema.index({ student: 1, assignment: 1 }, { unique: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
