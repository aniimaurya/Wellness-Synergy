import mongoose from "mongoose";

const goalSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  targetValue: { 
    type: Number, 
    required: true 
  },
  currentValue: { 
    type: Number, 
    default: 0 
  },
  unit: { 
    type: String, 
    required: true 
  },
  category: { 
    type: String, 
    enum: ['Fitness', 'Nutrition', 'Mental Health', 'General'], 
    required: true 
  },
  deadline: { 
    type: Date, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['Active', 'Completed', 'Paused'], 
    default: 'Active' 
  }
}, { timestamps: true });

export default mongoose.model("Goal", goalSchema);
