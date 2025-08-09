import express from 'express';
import Activity from '../models/Activity.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// POST /api/fitness - Create new fitness activity
router.post('/', requireAuth, async (req, res) => {
  try {
    const { type, duration, calories, notes, date } = req.body;
    
    const activity = new Activity({
      userId: req.user.id,
      type,
      duration: parseInt(duration, 10), // Ensure numeric values
      calories: parseInt(calories, 10), // Ensure numeric values
      notes: notes || "",
      date: date || new Date().toISOString().split('T')[0] // Store as YYYY-MM-DD string
    });

    const savedActivity = await activity.save();
    res.status(201).json(savedActivity);
  } catch (error) {
    console.error('Error creating activity:', error);
    res.status(500).json({ message: 'Error creating activity' });
  }
});

// GET /api/fitness - Get user's fitness activities
router.get('/', requireAuth, async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.user.id })
      .sort({ createdAt: -1 }); // Most recent first
    
    res.json(activities);
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ message: 'Error fetching activities' });
  }
});

// DELETE /api/fitness/:id - Delete fitness activity
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const activity = await Activity.findOne({
      _id: req.params.id,
      userId: req.user.id // Ensure user can only delete their own activities
    });

    if (!activity) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    await Activity.findByIdAndDelete(req.params.id);
    res.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    console.error('Error deleting activity:', error);
    res.status(500).json({ message: 'Error deleting workout' });
  }
});

export default router;
