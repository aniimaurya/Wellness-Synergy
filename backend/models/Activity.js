import mongoose from "mongoose";

const fitnessActivitySchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  type: { 
    type: String, 
    required: true 
  },
  duration: { 
    type: Number, 
    required: true 
  },
  calories: { 
    type: Number, 
    required: true 
  },
  date: { 
    type: String, // Changed from Date to String
    required: true // Store as YYYY-MM-DD format
  },
  notes: { 
    type: String, 
    default: "" 
  }
}, { timestamps: true });

export default mongoose.model("Activity", fitnessActivitySchema);
