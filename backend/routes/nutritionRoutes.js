import express from 'express';
import Nutrition from '../models/Nutrition.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// POST /api/nutrition - Create new nutrition entry
router.post('/', requireAuth, async (req, res) => {
  try {
    const { mealType, foodItems, calories, notes, date } = req.body;
    
    const nutrition = new Nutrition({
      userId: req.user.id,
      mealType,
      foodItems,
      calories: parseInt(calories, 10), // Ensure numeric value
      notes: notes || "",
      date: date || new Date().toISOString().split('T')[0] // Store as YYYY-MM-DD string
    });

    const savedNutrition = await nutrition.save();
    res.status(201).json(savedNutrition);
  } catch (error) {
    console.error('Error creating nutrition entry:', error);
    res.status(500).json({ message: 'Error creating nutrition entry' });
  }
});

// GET /api/nutrition - Get user's nutrition entries
router.get('/', requireAuth, async (req, res) => {
  try {
    const nutritionEntries = await Nutrition.find({ userId: req.user.id })
      .sort({ createdAt: -1 }); // Most recent first
    
    res.json(nutritionEntries);
  } catch (error) {
    console.error('Error fetching nutrition entries:', error);
    res.status(500).json({ message: 'Error fetching nutrition entries' });
  }
});

// DELETE /api/nutrition/:id - Delete nutrition entry
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const entry = await Nutrition.findOne({
      _id: req.params.id,
      userId: req.user.id // Ensure user can only delete their own entries
    });

    if (!entry) {
      return res.status(404).json({ message: 'Meal entry not found' });
    }

    await Nutrition.findByIdAndDelete(req.params.id);
    res.json({ message: 'Meal deleted successfully' });
  } catch (error) {
    console.error('Error deleting nutrition entry:', error);
    res.status(500).json({ message: 'Error deleting meal' });
  }
});

export default router;
