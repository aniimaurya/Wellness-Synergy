import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Goal from '../models/Goal.js';
import { sendEmail } from '../services/emailService.js';

// Get user notifications with pagination
export const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get notifications for the user
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const total = await Notification.countDocuments({ userId });
    const unreadCount = await Notification.countDocuments({
      userId,
      isRead: false,
    });

    res.json({
      notifications,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalNotifications: total,
        unreadCount,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: error.message });
  }
};

// Improved createNotification function
export const createNotification = async (req, res) => {
  try {
    const { userId, type, title, message, data = {}, sendEmailNotification = false } = req.body;

    console.log(`🔔 Creating notification: ${type} for user ${userId}`);

    const notification = new Notification({
      userId,
      type,
      title,
      message,
      data,
    });

    await notification.save();
    console.log(`✅ Notification saved to database: ${notification._id}`);

    // Send email notification if requested AND user has email notifications enabled
    if (sendEmailNotification) {
      try {
        const user = await User.findById(userId);
        console.log(`📧 Checking email preferences for user: ${user?.email}`);
        console.log(`Email notifications enabled: ${user?.emailNotifications?.enabled}`);
        
        if (user?.emailNotifications?.enabled) {
          // Check specific notification type preferences
          const typeEnabled = {
            goal_reminder: user.emailNotifications.goalReminders,
            goal_completed: user.emailNotifications.goalCompletions,
            goal_deadline_near: user.emailNotifications.deadlineAlerts,
            goal_overdue: user.emailNotifications.deadlineAlerts,
            health_milestone: user.emailNotifications.healthMilestones,
            daily_summary: user.emailNotifications.dailySummary,
          };

          const isTypeEnabled = typeEnabled[type] !== false;
          console.log(`Notification type ${type} enabled: ${isTypeEnabled}`);

          if (isTypeEnabled) {
            const emailData = {
              userName: user.name,
              goalTitle: data.goalTitle || title,
              currentValue: data.currentValue || 0,
              targetValue: data.targetValue || 0,
              unit: data.unit || '',
              ...data,
            };
            
            await sendEmail(user.email, type, emailData);
            console.log(`✅ Email sent for notification: ${type} to ${user.email}`);
          } else {
            console.log(`📧 Email notification disabled for type: ${type}`);
          }
        } else {
          console.log(`📧 Email notifications disabled for user: ${userId}`);
        }
      } catch (emailError) {
        console.error('❌ Email sending failed, but notification still created:', emailError);
      }
    }

    // If called from API, return response
    if (res) {
      res.status(201).json(notification);
    }

    return notification;
  } catch (error) {
    console.error('❌ Error creating notification:', error);
    if (res) {
      res.status(500).json({ error: error.message });
    }
    throw error;
  }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json(notification);
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: error.message });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.updateMany(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: error.message });
  }
};

// Archive notification
export const archiveNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId },
      { isArchived: true, archivedAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json(notification);
  } catch (error) {
    console.error('Error archiving notification:', error);
    res.status(500).json({ error: error.message });
  }
};

// Generate goal notifications (for scheduler)
export const generateGoalNotifications = async () => {
  try {
    console.log('🎯 Generating goal notifications...');

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Use 'deadline' and proper status value ('Completed', case-sensitive)
    const goals = await Goal.find({
      deadline: { $gte: now, $lte: tomorrow },
      status: { $ne: 'Completed' },
    }).populate('userId');

    for (const goal of goals) {
      const user = goal.userId;
      if (!user?.emailNotifications?.enabled) continue;

      const daysLeft = Math.ceil((goal.deadline - now) / (1000 * 60 * 60 * 24));
      const progressPercentage = Math.round((goal.currentValue / goal.targetValue) * 100);

      let notificationType = 'goal_reminder';
      let title = `Goal Reminder: ${goal.title}`;
      let message = `You have ${daysLeft} day(s) left to complete your goal.`;

      if (daysLeft <= 1) {
        notificationType = 'goal_deadline_near';
        title = `⏰ Deadline Approaching: ${goal.title}`;
        message = `Your goal deadline is approaching! You have ${daysLeft} day(s) left.`;
      }

      // Create notification
      const notification = new Notification({
        userId: user._id,
        type: notificationType,
        title,
        message,
        data: {
          goalId: goal._id,
          goalTitle: goal.title,
          daysLeft,
          progressPercentage,
          currentValue: goal.currentValue,
          targetValue: goal.targetValue,
          unit: goal.unit,
        },
      });

      await notification.save();

      // Send email if enabled (checks correct notification prefs)
      if (
        (notificationType === 'goal_reminder' && user.emailNotifications.goalReminders) ||
        (notificationType === 'goal_deadline_near' && user.emailNotifications.deadlineAlerts)
      ) {
        try {
          const emailData = {
            userName: user.name,
            goalTitle: goal.title,
            currentValue: goal.currentValue,
            targetValue: goal.targetValue,
            unit: goal.unit,
            progressPercentage,
            daysLeft,
          };

          await sendEmail(user.email, notificationType, emailData);
          console.log(`✅ Goal notification email sent to ${user.email}`);
        } catch (emailError) {
          console.error('❌ Failed to send goal notification email:', emailError);
        }
      }
    }

    console.log(`✅ Generated ${goals.length} goal notifications`);
  } catch (error) {
    console.error('❌ Error generating goal notifications:', error);
  }
};

// Generate health notifications (for scheduler)
export const generateHealthNotifications = async () => {
  try {
    console.log('🏃 Generating health notifications...');

    const users = await User.find({
      'emailNotifications.enabled': true,
      'emailNotifications.healthMilestones': true,
    });

    for (const user of users) {
      // Check for health milestones (update as per your actual healthData design)
      const todaySteps = user.healthData?.todaySteps || 0;
      const stepGoal = user.healthData?.stepGoal || 5000;

      if (todaySteps >= stepGoal) {
        const notification = new Notification({
          userId: user._id,
          type: 'health_milestone',
          title: '🏃 Daily Step Goal Achieved!',
          message: `Congratulations! You've reached your daily step goal of ${stepGoal} steps.`,
          data: {
            milestone: 'Daily Step Goal',
            value: todaySteps,
            unit: 'steps',
          },
        });

        await notification.save();

        // Send email
        try {
          const emailData = {
            userName: user.name,
            milestone: 'Daily Step Goal',
            value: todaySteps,
            unit: 'steps',
          };

          await sendEmail(user.email, 'health_milestone', emailData);
          console.log(`✅ Health milestone email sent to ${user.email}`);
        } catch (emailError) {
          console.error('❌ Failed to send health milestone email:', emailError);
        }
      }
    }

    console.log(`✅ Processed health notifications for ${users.length} users`);
  } catch (error) {
    console.error('❌ Error generating health notifications:', error);
  }
};

// Generate daily summary (for scheduler)
export const generateDailySummary = async () => {
  try {
    console.log('📊 Generating daily summaries...');

    const users = await User.find({
      'emailNotifications.enabled': true,
      'emailNotifications.dailySummary': true,
    });

    const today = new Date().toLocaleDateString();

    for (const user of users) {
      // Use status 'Completed', case sensitive
      const userGoals = await Goal.find({ userId: user._id });
      const completedGoals = userGoals.filter(goal => goal.status === 'Completed').length;
      const totalGoals = userGoals.length;

      const notification = new Notification({
        userId: user._id,
        type: 'daily_summary',
        title: '📊 Daily Wellness Summary',
        message: `Here's your wellness summary for ${today}`,
        data: {
          date: today,
          goalsCompleted: completedGoals,
          totalGoals,
          healthSummary: 'Health data processed',
        },
      });

      await notification.save();

      // Send email
      try {
        const emailData = {
          userName: user.name,
          date: today,
          goalsCompleted: completedGoals,
          totalGoals,
          healthSummary: `${completedGoals}/${totalGoals} goals on track`,
        };

        await sendEmail(user.email, 'daily_summary', emailData);
        console.log(`✅ Daily summary email sent to ${user.email}`);
      } catch (emailError) {
        console.error('❌ Failed to send daily summary email:', emailError);
      }
    }

    console.log(`✅ Generated daily summaries for ${users.length} users`);
  } catch (error) {
    console.error('❌ Error generating daily summaries:', error);
  }
};

// Delete notification function
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOneAndDelete({ _id: id, userId });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    console.log(`✅ Notification deleted: ${notification.title}`);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ error: error.message });
  }
};

// Cleanup function to prevent notification overflow
export const cleanupOldNotifications = async () => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Delete read notifications older than 30 days
    const result = await Notification.deleteMany({
      isRead: true,
      createdAt: { $lt: thirtyDaysAgo },
    });

    console.log(`✅ Cleaned up ${result.deletedCount} old notifications`);
    return result;
  } catch (error) {
    console.error('❌ Error cleaning up notifications:', error);
    throw error;
  }
};
