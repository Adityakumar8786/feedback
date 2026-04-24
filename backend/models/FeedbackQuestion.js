const mongoose = require('mongoose');

const feedbackQuestionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['teaching', 'communication', 'knowledge', 'punctuality', 'overall'],
      default: 'overall',
    },
    order: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FeedbackQuestion', feedbackQuestionSchema);
