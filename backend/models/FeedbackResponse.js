const mongoose = require('mongoose');

const feedbackResponseSchema = new mongoose.Schema(
  {
    feedback: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Feedback',
      required: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FeedbackQuestion',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FeedbackResponse', feedbackResponseSchema);
