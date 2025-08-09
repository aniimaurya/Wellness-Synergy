// routes/notificationRoutes.js
import express from 'express';
import {
  getUserNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  archiveNotification,
  deleteNotification,
  generateGoalNotifications,
  generateHealthNotifications,
  generateDailySummary
} from '../controllers/notificationController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Get user notifications
router.get('/', requireAuth, getUserNotifications);

// Create notification (for internal use)
router.post('/', requireAuth, createNotification);

// Mark notification as read
router.put('/:id/read', requireAuth, markAsRead);

// Mark all notifications as read
router.put('/mark-all-read', requireAuth, markAllAsRead);

// Archive notification
router.put('/:id/archive', requireAuth, archiveNotification);

// Delete notification - THIS WAS MISSING
router.delete('/:id', requireAuth, deleteNotification);

// Manual triggers for testing (remove in production)
router.post('/generate-goal-notifications', requireAuth, async (req, res) => {
  try {
    await generateGoalNotifications();
    res.json({ message: 'Goal notifications generated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/generate-health-notifications', requireAuth, async (req, res) => {
  try {
    await generateHealthNotifications();
    res.json({ message: 'Health notifications generated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/generate-daily-summary', requireAuth, async (req, res) => {
  try {
    await generateDailySummary();
    res.json({ message: 'Daily summary generated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
