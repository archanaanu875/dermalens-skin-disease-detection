import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      maxlength: 2000,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    type: {
      type: String,
      enum: ['feedback', 'bug', 'report'],
      default: 'feedback',
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
  },
  {
    timestamps: true,
    collection: 'feedback',
  }
);

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;
