// controllers/goalController.js
import Goal from '../models/Goal.js';
import { createNotification } from './notificationController.js';

// Create a new goal
export const createGoal = async (req, res) => {
  try {
    const goalData = { ...req.body, userId: req.user.id };
    const goal = new Goal(goalData);
    await goal.save();
    res.status(201).json(goal);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get all goals for user
export const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user.id });
    res.json(goals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single goal
export const getGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user.id });
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    res.json(goal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update goal - WITH NOTIFICATION TRIGGER
export const updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    // Get the existing goal to check previous status
    const existingGoal = await Goal.findOne({ _id: id, userId });
    if (!existingGoal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const wasCompleted = existingGoal.status === 'completed';
    const isNowCompleted = updateData.status === 'completed';

    // Update the goal
    const goal = await Goal.findOneAndUpdate(
      { _id: id, userId },
      updateData,
      { new: true }
    );

    // CREATE NOTIFICATION WHEN GOAL IS COMPLETED
    if (!wasCompleted && isNowCompleted) {
      console.log(`🎉 Goal completed: ${goal.title} - Creating notification...`);
      
      try {
        // Create notification using your existing function
        const notificationData = {
          userId: userId,
          type: 'goal_completed',
          title: `🎉 Goal Completed: ${goal.title}`,
          message: `Congratulations! You've successfully completed your goal.`,
          data: {
            goalId: goal._id,
            goalTitle: goal.title,
            currentValue: goal.currentValue,
            targetValue: goal.targetValue,
            unit: goal.unit
          },
          sendEmailNotification: true
        };

        // Call your existing createNotification function
        await createNotification({ body: notificationData });
        console.log(`✅ Goal completion notification created successfully`);
      } catch (notificationError) {
        console.error('❌ Failed to create goal completion notification:', notificationError);
        // Don't fail the goal update if notification fails
      }
    }

    res.json(goal);
  } catch (error) {
    console.error('Error updating goal:', error);
    res.status(500).json({ error: error.message });
  }
};

// Delete goal
export const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get goal statistics
export const getGoalStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const goals = await Goal.find({ userId });
    
    const stats = {
      total: goals.length,
      completed: goals.filter(g => g.status === 'completed').length,
      inProgress: goals.filter(g => g.status === 'in-progress').length,
      pending: goals.filter(g => g.status === 'pending').length
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
