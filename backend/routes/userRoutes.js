import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  upload,
} from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';
import User from '../models/User.js';
import nodemailer from 'nodemailer';

const router = express.Router();

// Authentication routes
router.post('/register', register);
router.post('/login', login);

// Profile routes
router.get('/profile', requireAuth, getProfile);
router.put('/profile', requireAuth, upload.single('avatar'), updateProfile);

// ====== SETTINGS ROUTES ======

// Get user settings
router.get('/settings', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Return user settings with defaults
    const settings = {
      appSettings: user.appSettings || {
        darkMode: false,
        language: 'en',
        timezone: 'UTC',
        dateFormat: 'MM/DD/YYYY',
        units: 'metric'
      },
      notifications: user.notifications || {
        pushNotifications: true,
        syncAlerts: true,
        browserNotifications: true
      },
      privacy: user.privacy || {
        profileVisibility: 'private',
        dataSharing: false,
        analyticsOptOut: false,
        googleFitSync: user.googleFit?.connected || false
      }
    };
    
    console.log(`✅ Settings fetched for user: ${user.email}`);
    res.json(settings);
  } catch (error) {
    console.error('Error fetching user settings:', error);
    res.status(500).json({ error: 'Failed to fetch user settings' });
  }
});

// Update user settings
router.put('/settings', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { appSettings, notifications, privacy } = req.body;
    
    const updateData = {};
    if (appSettings) updateData.appSettings = appSettings;
    if (notifications) updateData.notifications = notifications;
    if (privacy) {
      updateData.privacy = privacy;
      // Update Google Fit connection status
      if (privacy.googleFitSync !== undefined) {
        updateData['googleFit.connected'] = privacy.googleFitSync;
      }
    }
    
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true }
    );
    
    console.log(`✅ Settings updated for user: ${user.email}`);
    res.json({ 
      success: true, 
      message: 'Settings updated successfully',
      settings: {
        appSettings: user.appSettings,
        notifications: user.notifications,
        privacy: user.privacy
      }
    });
  } catch (error) {
    console.error('Error updating user settings:', error);
    res.status(500).json({ error: 'Failed to update user settings' });
  }
});

// Export data endpoint
router.get('/export-data', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Get user's complete data for export
    const userData = {
      profile: {
        name: user.name,
        email: user.email,
        bio: user.bio,
        gender: user.gender,
        avatar: user.avatar,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      settings: {
        appSettings: user.appSettings || {},
        notifications: user.notifications || {},
        privacy: user.privacy || {},
        emailNotifications: user.emailNotifications || {}
      },
      integrations: {
        googleFit: {
          connected: user.googleFit?.connected || false,
          connectedAt: user.googleFit?.connectedAt || null,
          lastSync: user.googleFit?.lastSync || null
        }
      },
      support: {
        totalTickets: user.supportTickets?.length || 0,
        tickets: user.supportTickets || []
      },
      exportInfo: {
        exportDate: new Date().toISOString(),
        exportedBy: user.name,
        dataVersion: '1.0'
      }
    };
    
    console.log(`✅ Data exported for user: ${user.email}`);
    res.json(userData);
  } catch (error) {
    console.error('Error exporting user data:', error);
    res.status(500).json({ error: 'Failed to export user data' });
  }
});

// Delete account endpoint
router.delete('/account', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Delete user account
    await User.findByIdAndDelete(userId);
    
    console.log(`✅ Account deleted for user: ${user.email}`);
    res.json({ 
      success: true, 
      message: 'Account deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// ====== SUPPORT & HELP ROUTES ======

// Submit contact support form
router.post('/contact-support', requireAuth, async (req, res) => {
  try {
    const { name, email, subject, category, message, priority } = req.body;
    const userId = req.user.id;

    // Create support ticket
    const supportTicket = {
      ticketId: Date.now().toString(),
      name,
      email,
      subject,
      category,
      message,
      priority: priority || 'medium',
      status: 'open',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Save to user's support tickets
    await User.findByIdAndUpdate(userId, {
      $push: { supportTickets: supportTicket }
    });

    // Send email notification to support team
    try {
      const { sendEmail } = await import('../services/emailService.js');
      
      const emailData = {
        userName: name,
        userEmail: email,
        subject,
        category,
        message,
        priority,
        ticketId: supportTicket.ticketId
      };

      // Send to support team
      await sendEmail(
        process.env.SUPPORT_EMAIL || process.env.EMAIL_USER,
        'support_ticket',
        emailData
      );

      // Send confirmation to user
      await sendEmail(email, 'support_confirmation', {
        userName: name,
        subject,
        ticketId: supportTicket.ticketId
      });

      console.log(`✅ Support ticket created and emails sent for user: ${email}`);
    } catch (emailError) {
      console.error('❌ Failed to send support emails:', emailError);
    }

    res.json({
      success: true,
      message: 'Your message has been sent! We\'ll get back to you within 24 hours.',
      ticketId: supportTicket.ticketId
    });
  } catch (error) {
    console.error('Error creating support ticket:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send message. Please try again.'
    });
  }
});

// Get user's support tickets
router.get('/support-tickets', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const tickets = user.supportTickets || [];
    
    res.json({
      success: true,
      tickets: tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    });
  } catch (error) {
    console.error('Error fetching support tickets:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch support tickets'
    });
  }
});

// Get FAQ data
router.get('/faq', async (req, res) => {
  try {
    const faqs = [
      {
        id: 1,
        question: "How do I connect my Google Fit account?",
        answer: "Go to your Dashboard and click the 'Connect Google Fit' button. Follow the OAuth flow to authorize access to your fitness data. Once connected, your steps, calories, and activities will sync automatically.",
        category: "google-fit",
        views: 1250,
        helpful: 45
      },
      {
        id: 2,
        question: "Why isn't my Google Fit data syncing?",
        answer: "Check your internet connection and ensure you've granted the necessary permissions. Try manually syncing by clicking the sync button on your dashboard. If issues persist, disconnect and reconnect your Google Fit account.",
        category: "sync",
        views: 890,
        helpful: 32
      },
      {
        id: 3,
        question: "How do I set up goals?",
        answer: "Navigate to the Goals page and click 'New Goal'. Choose your goal type (steps, calories burned, etc.), set your target value, and deadline. You can track progress and update your goals anytime.",
        category: "goals",
        views: 1100,
        helpful: 38
      },
      {
        id: 4,
        question: "Can I export my wellness data?",
        answer: "Yes! Go to Settings > Data Management and click 'Export Data'. This will download a JSON file with all your fitness activities, nutrition entries, mood logs, and goals.",
        category: "data",
        views: 670,
        helpful: 28
      },
      {
        id: 5,
        question: "How do I delete my account?",
        answer: "In Settings > Data Management, you'll find the 'Delete Account' section. Type 'DELETE' to confirm and permanently remove your account and all associated data.",
        category: "account",
        views: 450,
        helpful: 15
      },
      {
        id: 6,
        question: "What data does the app collect?",
        answer: "We collect fitness activities, nutrition entries, mood logs, and goals you manually enter, plus any Google Fit data you choose to sync. View our Privacy Policy for complete details.",
        category: "privacy",
        views: 320,
        helpful: 12
      },
      {
        id: 7,
        question: "How do I change my email notification preferences?",
        answer: "Go to Settings > Email Notification Preferences. You can enable/disable different types of notifications like goal reminders, completions, and daily summaries. Don't forget to test your email settings!",
        category: "notifications",
        views: 520,
        helpful: 22
      },
      {
        id: 8,
        question: "What browsers are supported?",
        answer: "Wellness Synergy works best on Chrome, Firefox, Safari, and Edge. We recommend using the latest version of your browser for optimal performance.",
        category: "technical",
        views: 280,
        helpful: 8
      },
      {
        id: 9,
        question: "How do I update my profile information?",
        answer: "Go to Settings > Profile Information. You can update your name, email, bio, and change your password. Don't forget to save your changes!",
        category: "account",
        views: 340,
        helpful: 18
      },
      {
        id: 10,
        question: "How do automatic fitness emails work?",
        answer: "The app automatically sends emails based on your goals and progress. You'll receive goal reminders, achievement notifications, and daily summaries based on your email preferences in Settings.",
        category: "notifications",
        views: 460,
        helpful: 25
      }
    ];

    res.json({
      success: true,
      faqs,
      totalFAQs: faqs.length
    });
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch FAQs'
    });
  }
});

// Track FAQ view/interaction
router.post('/faq/:id/view', async (req, res) => {
  try {
    const faqId = req.params.id;
    // In a real app, you'd update the FAQ view count in database
    console.log(`FAQ ${faqId} viewed`);
    
    res.json({
      success: true,
      message: 'FAQ view tracked'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to track FAQ view'
    });
  }
});

// Mark FAQ as helpful
router.post('/faq/:id/helpful', async (req, res) => {
  try {
    const faqId = req.params.id;
    // In a real app, you'd increment the helpful count in database
    console.log(`FAQ ${faqId} marked as helpful`);
    
    res.json({
      success: true,
      message: 'Thank you for your feedback!'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to record feedback'
    });
  }
});

// Get help resources
router.get('/help-resources', async (req, res) => {
  try {
    const resources = {
      quickLinks: [
        { title: 'Getting Started Guide', url: '/docs/getting-started', icon: 'book' },
        { title: 'Google Fit Setup', url: '/docs/google-fit', icon: 'link' },
        { title: 'Goal Setting Tips', url: '/docs/goals', icon: 'target' },
        { title: 'Privacy Policy', url: '/docs/privacy', icon: 'shield' }
      ],
      videoTutorials: [
        { title: 'App Overview', url: '/videos/overview', duration: '3:45' },
        { title: 'Setting Up Goals', url: '/videos/goals', duration: '2:20' },
        { title: 'Connecting Google Fit', url: '/videos/googlefit', duration: '1:50' }
      ],
      supportInfo: {
        email: process.env.SUPPORT_EMAIL || 'support@wellnesssynergy.com',
        hours: 'Monday - Friday, 9 AM - 6 PM EST',
        averageResponseTime: '2-4 hours'
      }
    };

    res.json({
      success: true,
      resources
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch help resources'
    });
  }
});

// ====== EMAIL PREFERENCES ROUTES ======

// Get email preferences - improved version
router.get('/email-preferences', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Ensure the structure matches your frontend exactly
    const defaultPreferences = {
      enabled: true,
      goalReminders: true,
      goalCompletions: true,
      deadlineAlerts: true,
      healthMilestones: true,
      dailySummary: false
    };
    
    // Merge user preferences with defaults
    const preferences = {
      ...defaultPreferences,
      ...(user.emailNotifications || {})
    };
    
    res.json(preferences);
  } catch (error) {
    console.error('Error fetching email preferences:', error);
    res.status(500).json({ 
      error: 'Failed to fetch email preferences',
      details: error.message 
    });
  }
});

// Update email preferences with validation
router.put('/email-preferences', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    let preferences = req.body;
    
    // Validate preferences - if main email is disabled, disable all sub-preferences
    if (!preferences.enabled) {
      preferences = {
        ...preferences,
        goalReminders: false,
        goalCompletions: false,
        deadlineAlerts: false,
        healthMilestones: false,
        dailySummary: false
      };
    }
    
    const user = await User.findByIdAndUpdate(userId, {
      emailNotifications: preferences
    }, { new: true });
    
    console.log(`✅ Email preferences updated for user: ${user.email}`);
    console.log('New preferences:', preferences);
    
    res.json({ 
      success: true, 
      message: 'Email preferences updated successfully',
      preferences: user.emailNotifications
    });
  } catch (error) {
    console.error('Error updating email preferences:', error);
    res.status(500).json({ 
      error: 'Failed to update email preferences',
      details: error.message 
    });
  }
});

// ====== EMAIL TESTING ROUTES ======

// Test basic email functionality
router.post('/test-email-basic', requireAuth, async (req, res) => {
  try {
    console.log('Testing email with:');
    console.log('EMAIL_USER:', process.env.EMAIL_USER);
    console.log('EMAIL_PASSWORD exists:', !!process.env.EMAIL_PASSWORD);
        
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    const result = await transporter.sendMail({
      from: `"Wellness Synergy" <${process.env.EMAIL_USER}>`,
      to: req.user.email,
      subject: 'Basic Email Test - Wellness Synergy',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #325341;">🎉 Email Test Successful!</h2>
          <p>Hi ${req.user.name},</p>
          <p>If you're reading this, your email notification system is working perfectly!</p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Test Details:</strong></p>
            <p>✅ SMTP Connection: Working</p>
            <p>✅ Authentication: Successful</p>
            <p>✅ Email Delivery: Confirmed</p>
          </div>
          <p>From: Wellness Synergy App</p>
          <p style="color: #6c757d; font-size: 0.9rem;">This was a test email to verify your notification system.</p>
        </div>
      `
    });

    res.json({
      success: true,
      messageId: result.messageId,
      message: 'Email sent successfully!',
      sentTo: req.user.email
    });
  } catch (error) {
    console.error('Email test failed:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      code: error.code,
      details: 'Check server logs for more information'
    });
  }
});

// Test email service using your email service module
router.post('/test-email-service', requireAuth, async (req, res) => {
  try {
    // Check if email service is available
    try {
      const { sendEmail, verifyEmailConfig } = await import('../services/emailService.js');
      
      // Verify configuration first
      const isConfigValid = await verifyEmailConfig();
      if (!isConfigValid) {
        return res.status(500).json({
          success: false,
          message: 'Email configuration is invalid. Check your environment variables.'
        });
      }
      
      const testEmailData = {
        userName: req.user.name,
        goalTitle: 'Test Goal - Service Integration',
        currentValue: 75,
        targetValue: 100,
        unit: 'steps',
        progressPercentage: 75,
        daysLeft: 3
      };
      
      const result = await sendEmail(
        req.user.email,
        'goal_reminder',
        testEmailData
      );
      
      res.json({
        success: true,
        messageId: result.messageId,
        message: 'Email service test completed successfully!',
        sentTo: req.user.email
      });
    } catch (importError) {
      console.error('Email service import error:', importError);
      res.status(500).json({
        success: false,
        error: 'Email service not properly configured',
        message: 'Please ensure emailService.js exists and is properly configured',
        details: importError.message
      });
    }
  } catch (error) {
    console.error('Email service test error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Email service test failed'
    });
  }
});

// Test Gmail connection directly with debug logging
router.post('/test-gmail-direct', requireAuth, async (req, res) => {
  try {
    console.log('=== GMAIL DIRECT TEST ===');
    console.log('EMAIL_USER:', process.env.EMAIL_USER);
    console.log('EMAIL_PASSWORD length:', process.env.EMAIL_PASSWORD?.length);
    console.log('Target email:', req.user.email);
    console.log('========================');
        
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      },
      debug: true, // Enable debug logging
      logger: true // Enable logging
    });

    // Test the connection first
    console.log('🔌 Testing SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection verified');

    const result = await transporter.sendMail({
      from: `"Wellness Synergy" <${process.env.EMAIL_USER}>`,
      to: req.user.email,
      subject: 'Direct Gmail Test - ' + new Date().toLocaleTimeString(),
      text: 'This is a plain text test email',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #325341;">Gmail Direct Test Successful!</h2>
          <p>Hi ${req.user.name},</p>
          <p>If you see this, your Gmail setup is working perfectly!</p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Test Details:</strong></p>
            <p>✅ SMTP Connection: Working</p>
            <p>✅ Authentication: Successful</p>
            <p>✅ Email Delivery: Confirmed</p>
            <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
          </div>
        </div>
      `
    });

    console.log('✅ Email sent:', result.messageId);
    console.log('📨 Accepted:', result.accepted);
    console.log('🚫 Rejected:', result.rejected);
        
    res.json({
      success: true,
      messageId: result.messageId,
      accepted: result.accepted,
      rejected: result.rejected,
      info: 'Check your email (and spam folder)'
    });
  } catch (error) {
    console.error('❌ Gmail direct test failed:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      code: error.code,
      response: error.response
    });
  }
});

// ====== UTILITY ROUTES ======

// Check user email settings and configuration
router.get('/check-email-settings', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      userEmail: user.email,
      emailNotifications: user.emailNotifications || 'Not configured',
      hasEmailPrefs: !!user.emailNotifications,
      environmentConfig: {
        emailUserConfigured: !!process.env.EMAIL_USER,
        emailPasswordConfigured: !!process.env.EMAIL_PASSWORD,
        frontendUrlConfigured: !!process.env.FRONTEND_URL
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize email preferences for users who don't have them
router.post('/init-email-prefs', requireAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, {
      $set: {
        'emailNotifications.enabled': true,
        'emailNotifications.goalReminders': true,
        'emailNotifications.goalCompletions': true,
        'emailNotifications.deadlineAlerts': true,
        'emailNotifications.healthMilestones': true,
        'emailNotifications.dailySummary': false
      }
    }, { new: true });

    res.json({
      success: true,
      message: 'Email preferences initialized successfully',
      emailNotifications: user.emailNotifications
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Force enable all email preferences for testing
router.post('/force-enable-emails', requireAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, {
      $set: {
        'emailNotifications.enabled': true,
        'emailNotifications.goalReminders': true,
        'emailNotifications.goalCompletions': true,
        'emailNotifications.deadlineAlerts': true,
        'emailNotifications.healthMilestones': true,
        'emailNotifications.dailySummary': true
      }
    }, { new: true });

    console.log('✅ Email preferences force-enabled for user:', user.email);
        
    res.json({
      success: true,
      message: 'All email notifications force-enabled',
      emailNotifications: user.emailNotifications,
      userEmail: user.email
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Debug environment variables (REMOVE IN PRODUCTION)
router.get('/debug-email-config', requireAuth, (req, res) => {
  res.json({
    emailUser: process.env.EMAIL_USER || 'NOT_SET',
    emailPasswordExists: !!process.env.EMAIL_PASSWORD,
    frontendUrl: process.env.FRONTEND_URL || 'NOT_SET',
    nodeEnv: process.env.NODE_ENV || 'development'
  });
});

export default router;
