import mongoose from "mongoose";

const nutritionSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  mealType: { 
    type: String, 
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'], 
    required: true 
  },
  foodItems: { 
    type: String, 
    required: true 
  },
  calories: { 
    type: Number, 
    required: true 
  },
  date: { 
    type: String, 
    required: true 
  },
  notes: { 
    type: String, 
    default: "" 
  }
}, { timestamps: true });

export default mongoose.model("Nutrition", nutritionSchema);
