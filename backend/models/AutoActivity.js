import mongoose from 'mongoose';

const autoActivitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    required: true
  },
  startTime: Date,
  endTime: Date,
  steps: {
    type: Number,
    default: 0
  },
  distance: {
    type: Number,
    default: 0
  },
  calories: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number,
    default: 0
  },
  source: {
    type: String,
    enum: ['google-fit', 'apple-health', 'detected', 'manual'],
    default: 'manual'
  },
  confirmed: {
    type: Boolean,
    default: false
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

export default mongoose.model('AutoActivity', autoActivitySchema);
