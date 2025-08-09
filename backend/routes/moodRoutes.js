import express from 'express';
import Mood from '../models/Mood.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// POST /api/mood - Create new mood entry
router.post('/', requireAuth, async (req, res) => {
  try {
    const { mood, notes, date } = req.body;
    
    // Map emoji to mood level for analytics
    const moodLevelMap = {
      '😊': 4, // Happy
      '😐': 3, // Neutral
      '😔': 2, // Sad
      '😰': 1  // Anxious
    };
    
    const moodEntry = new Mood({
      userId: req.user.id,
      mood,
      moodLevel: moodLevelMap[mood],
      notes: notes || "",
      date: date || new Date().toISOString().split('T')[0] // Store as YYYY-MM-DD string
    });

    const savedMood = await moodEntry.save();
    res.status(201).json(savedMood);
  } catch (error) {
    console.error('Error creating mood entry:', error);
    res.status(500).json({ message: 'Error creating mood entry' });
  }
});

// GET /api/mood - Get user's mood entries
router.get('/', requireAuth, async (req, res) => {
  try {
    const moodEntries = await Mood.find({ userId: req.user.id })
      .sort({ createdAt: -1 }); // Most recent first
    
    res.json(moodEntries);
  } catch (error) {
    console.error('Error fetching mood entries:', error);
    res.status(500).json({ message: 'Error fetching mood entries' });
  }
});

// GET /api/mood/analytics - Get mood analytics for dashboard
router.get('/analytics', requireAuth, async (req, res) => {
  try {
    const moodEntries = await Mood.find({ userId: req.user.id });
    
    // Calculate mood distribution for pie chart
    const moodCounts = {
      '😊': 0, '😐': 0, '😔': 0, '😰': 0
    };
    
    moodEntries.forEach(entry => {
      moodCounts[entry.mood]++;
    });
    
    const total = moodEntries.length;
    const moodPercentages = {
      Happy: total > 0 ? Math.round((moodCounts['😊'] / total) * 100) : 0,
      Neutral: total > 0 ? Math.round((moodCounts['😐'] / total) * 100) : 0,
      Sad: total > 0 ? Math.round((moodCounts['😔'] / total) * 100) : 0,
      Anxious: total > 0 ? Math.round((moodCounts['😰'] / total) * 100) : 0
    };
    
    res.json({
      distribution: moodPercentages,
      totalEntries: total,
      averageMoodLevel: total > 0 ? 
        moodEntries.reduce((sum, entry) => sum + entry.moodLevel, 0) / total : 0
    });
  } catch (error) {
    console.error('Error fetching mood analytics:', error);
    res.status(500).json({ message: 'Error fetching mood analytics' });
  }
});

// DELETE /api/mood/:id - Delete mood entry
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const entry = await Mood.findOne({
      _id: req.params.id,
      userId: req.user.id // Ensure user can only delete their own entries
    });

    if (!entry) {
      return res.status(404).json({ message: 'Mood entry not found' });
    }

    await Mood.findByIdAndDelete(req.params.id);
    res.json({ message: 'Mood entry deleted successfully' });
  } catch (error) {
    console.error('Error deleting mood entry:', error);
    res.status(500).json({ message: 'Error deleting mood entry' });
  }
});

export default router;
