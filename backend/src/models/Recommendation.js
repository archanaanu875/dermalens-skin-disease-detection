import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
  {
    diseaseName: {
      type: String,
      required: [true, 'Disease name is required'],
      trim: true,
    },
    normalizedDiseaseName: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    precautions: {
      type: [String],
      default: [],
    },
    nextSteps: {
      type: [String],
      default: [],
    },
    homeCare: {
      type: [String],
      default: [],
    },
    consultDoctor: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'recommendations',
  }
);

recommendationSchema.pre('validate', function setNormalizedDiseaseName(next) {
  if (this.diseaseName) {
    this.normalizedDiseaseName = this.diseaseName.trim().toLowerCase();
  }
  next();
});

const Recommendation = mongoose.model('Recommendation', recommendationSchema);
export default Recommendation;
