// services/notificationScheduler.js - UPDATE YOUR EXISTING FILE
import cron from 'node-cron';
import { 
  generateGoalNotifications, 
  generateHealthNotifications, 
  generateDailySummary,
  cleanupOldNotifications
} from '../controllers/notificationController.js';

export const startNotificationScheduler = () => {
  console.log('🕐 Starting notification scheduler...');
  
  // Check for goal notifications every hour
  cron.schedule('0 * * * *', async () => {
    console.log('🎯 Running goal notification check...');
    try {
      await generateGoalNotifications();
    } catch (error) {
      console.error('Error in goal notifications:', error);
    }
  });
  
  // Check for health milestones every 30 minutes
  cron.schedule('*/30 * * * *', async () => {
    console.log('🏃 Running health notification check...');
    try {
      await generateHealthNotifications();
    } catch (error) {
      console.error('Error in health notifications:', error);
    }
  });
  
  // Generate daily summaries at 8 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('📊 Generating daily summaries...');
    try {
      await generateDailySummary();
    } catch (error) {
      console.error('Error in daily summaries:', error);
    }
  });

  // ADD CLEANUP JOB - Run daily at 2 AM
  cron.schedule('0 2 * * *', async () => {
    console.log('🧹 Running notification cleanup...');
    try {
      await cleanupOldNotifications();
    } catch (error) {
      console.error('Error in notification cleanup:', error);
    }
  });
  
  // Test notification every 5 minutes (REMOVE IN PRODUCTION)
  if (process.env.NODE_ENV === 'development') {
    cron.schedule('*/5 * * * *', async () => {
      console.log('🧪 Running test notification check...');
      try {
        await generateGoalNotifications();
      } catch (error) {
        console.error('Error in test notifications:', error);
      }
    });
  }
  
  console.log('✅ Notification scheduler started successfully');
};

export const stopNotificationScheduler = () => {
  cron.getTasks().forEach(task => task.destroy());
  console.log('🛑 Notification scheduler stopped');
};
