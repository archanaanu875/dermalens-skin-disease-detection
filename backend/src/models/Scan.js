import mongoose from 'mongoose';

const scanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    cloudinaryPublicId: {
      type: String,
      required: true,
    },
    predictedDisease: {
      type: String,
      trim: true,
      default: '',
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    aiResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    keyUsed: {
      type: String,
      enum: ['key1', 'key2', 'none'],
      default: 'none',
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    errorMessage: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'scans',
  }
);

const Scan = mongoose.model('Scan', scanSchema);
export default Scan;
