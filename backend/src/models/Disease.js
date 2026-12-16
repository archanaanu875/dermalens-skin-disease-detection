import mongoose from 'mongoose';

const diseaseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Disease name is required'],
      trim: true,
    },
    normalizedName: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    symptoms: {
      type: [String],
      default: [],
    },
    causes: {
      type: [String],
      default: [],
    },
    affectedAreas: {
      type: [String],
      default: [],
    },
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe', 'varies'],
      default: 'varies',
    },
  },
  {
    timestamps: true,
    collection: 'diseases',
  }
);

diseaseSchema.pre('validate', function setNormalizedName(next) {
  if (this.name) {
    this.normalizedName = this.name.trim().toLowerCase();
  }
  next();
});

const Disease = mongoose.model('Disease', diseaseSchema);
export default Disease;
