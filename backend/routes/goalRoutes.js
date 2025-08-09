import express from 'express';
import Goal from '../models/Goal.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// POST /api/goals - Create new goal
router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, description, targetValue, unit, category, deadline } = req.body;
    
    const goal = new Goal({
      userId: req.user.id,
      title,
      description,
      targetValue,
      unit,
      category,
      deadline: new Date(deadline)
    });

    const savedGoal = await goal.save();
    res.status(201).json(savedGoal);
  } catch (error) {
    console.error('Error creating goal:', error);
    res.status(500).json({ message: 'Error creating goal' });
  }
});

// GET /api/goals - Get user's goals
router.get('/', requireAuth, async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user.id })
      .sort({ createdAt: -1 }); // Most recent first
    
    res.json(goals);
  } catch (error) {
    console.error('Error fetching goals:', error);
    res.status(500).json({ message: 'Error fetching goals' });
  }
});

// PUT /api/goals/:id/progress - Update goal progress
router.put('/:id/progress', requireAuth, async (req, res) => {
  try {
    const { currentValue } = req.body;
    
    const goal = await Goal.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }
    
    goal.currentValue = currentValue;
    
    // Auto-complete goal if target is reached
    if (currentValue >= goal.targetValue) {
      goal.status = 'Completed';
    }
    
    const updatedGoal = await goal.save();
    res.json(updatedGoal);
  } catch (error) {
    console.error('Error updating goal progress:', error);
    res.status(500).json({ message: 'Error updating goal progress' });
  }
});

// GET /api/goals/analytics - Get goal analytics for dashboard
router.get('/analytics', requireAuth, async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user.id });
    
    const analytics = {
      totalGoals: goals.length,
      completedGoals: goals.filter(g => g.status === 'Completed').length,
      activeGoals: goals.filter(g => g.status === 'Active').length,
      averageProgress: goals.length > 0 ? 
        goals.reduce((sum, goal) => sum + (goal.currentValue / goal.targetValue * 100), 0) / goals.length : 0
    };
    
    res.json(analytics);
  } catch (error) {
    console.error('Error fetching goal analytics:', error);
    res.status(500).json({ message: 'Error fetching goal analytics' });
  }
});

export default router;
