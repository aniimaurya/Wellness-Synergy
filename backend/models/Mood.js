import mongoose from "mongoose";

const moodSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  mood: { 
    type: String, 
    enum: ['😊', '😐', '😔', '😰'], 
    required: true 
  },
  moodLevel: { 
    type: Number, 
    min: 1, 
    max: 4, 
    required: true 
  },
  notes: { 
    type: String, 
    default: "" 
  },
  date: { 
    type: String,
    required: true 
  }
}, { timestamps: true });

export default mongoose.model("Mood", moodSchema);
