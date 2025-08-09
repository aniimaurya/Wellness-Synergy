import nodemailer from 'nodemailer';

// Create reusable transporter using nodemailer.createTransport
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Email templates
const getEmailTemplate = (type, data) => {
  const baseStyle = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff;">
  `;

  const templates = {
    goal_reminder: {
      subject: `Goal Reminder: ${data.goalTitle || 'Your Goal'}`,
      html: `
        ${baseStyle}
          <h2 style="color: #325341;">🎯 Goal Reminder</h2>
          <p>Hi ${data.userName || 'there'},</p>
          <p>Just a friendly reminder about your goal: <strong>${data.goalTitle || 'Your Goal'}</strong></p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Progress:</strong> ${data.currentValue || 0}/${data.targetValue || 0} ${data.unit || ''}</p>
            <p><strong>Completion:</strong> ${data.progressPercentage || 0}%</p>
            <p><strong>Days Left:</strong> ${data.daysLeft || 'N/A'}</p>
          </div>
          <p>Keep pushing toward your goal! 💪</p>
          <p style="color: #6c757d; font-size: 0.9rem;">From: Wellness Synergy</p>
        </div>
      `
    },
    goal_completed: {
      subject: `🎉 Congratulations! Goal Completed: ${data.goalTitle || 'Your Goal'}`,
      html: `
        ${baseStyle}
          <h2 style="color: #28a745;">🎉 Goal Completed!</h2>
          <p>Hi ${data.userName || 'there'},</p>
          <p>Congratulations! You've successfully completed your goal: <strong>${data.goalTitle || 'Your Goal'}</strong></p>
          <div style="background: #d4edda; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
            <p><strong>Final Progress:</strong> ${data.currentValue || 0}/${data.targetValue || 0} ${data.unit || ''}</p>
            <p><strong>Achievement:</strong> 100% Complete! 🏆</p>
          </div>
          <p>Great job on reaching your wellness goal!</p>
          <p style="color: #6c757d; font-size: 0.9rem;">From: Wellness Synergy</p>
        </div>
      `
    },
    goal_deadline_near: {
      subject: `⏰ Deadline Approaching: ${data.goalTitle || 'Your Goal'}`,
      html: `
        ${baseStyle}
          <h2 style="color: #ffc107;">⏰ Deadline Approaching</h2>
          <p>Hi ${data.userName || 'there'},</p>
          <p>Your goal deadline is approaching: <strong>${data.goalTitle || 'Your Goal'}</strong></p>
          <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <p><strong>Current Progress:</strong> ${data.currentValue || 0}/${data.targetValue || 0} ${data.unit || ''}</p>
            <p><strong>Completion:</strong> ${data.progressPercentage || 0}%</p>
            <p><strong>Days Remaining:</strong> ${data.daysLeft || 'N/A'}</p>
          </div>
          <p>Time to push harder! You can do this! 🚀</p>
          <p style="color: #6c757d; font-size: 0.9rem;">From: Wellness Synergy</p>
        </div>
      `
    },
    health_milestone: {
      subject: `🏃 Health Milestone Achieved!`,
      html: `
        ${baseStyle}
          <h2 style="color: #17a2b8;">🏃 Health Milestone Achieved!</h2>
          <p>Hi ${data.userName || 'there'},</p>
          <p>Congratulations on reaching a new health milestone!</p>
          <div style="background: #d1ecf1; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #17a2b8;">
            <p><strong>Achievement:</strong> ${data.milestone || 'New milestone'}</p>
            <p><strong>Value:</strong> ${data.value || 'N/A'} ${data.unit || ''}</p>
          </div>
          <p>Keep up the excellent work! 💪</p>
          <p style="color: #6c757d; font-size: 0.9rem;">From: Wellness Synergy</p>
        </div>
      `
    },
    daily_summary: {
      subject: `📊 Daily Wellness Summary`,
      html: `
        ${baseStyle}
          <h2 style="color: #6c757d;">📊 Daily Wellness Summary</h2>
          <p>Hi ${data.userName || 'there'},</p>
          <p>Here's your daily wellness summary for ${data.date || 'today'}:</p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h6>Today's Activities:</h6>
            <p><strong>Goals Progress:</strong> ${data.goalsCompleted || 0}/${data.totalGoals || 0} goals on track</p>
            <p><strong>Health Metrics:</strong> ${data.healthSummary || 'No data available'}</p>
          </div>
          <p>Keep building those healthy habits! 🌟</p>
          <p style="color: #6c757d; font-size: 0.9rem;">From: Wellness Synergy</p>
        </div>
      `
    },
    support_ticket: {
      subject: `New Support Ticket: ${data.subject || 'Support Request'}`,
      html: `
        ${baseStyle}
          <h2 style="color: #dc3545;">🎫 New Support Ticket</h2>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>From:</strong> ${data.userName || 'User'} (${data.userEmail || 'No email'})</p>
            <p><strong>Subject:</strong> ${data.subject || 'No subject'}</p>
            <p><strong>Category:</strong> ${data.category || 'General'}</p>
            <p><strong>Priority:</strong> ${data.priority || 'Normal'}</p>
            <p><strong>Ticket ID:</strong> #${data.ticketId || 'N/A'}</p>
          </div>
          <div style="background: #fff; padding: 20px; border-left: 4px solid #dc3545; margin: 20px 0;">
            <h4>Message:</h4>
            <p style="white-space: pre-wrap;">${data.message || 'No message provided'}</p>
          </div>
          <p style="color: #6c757d; font-size: 0.9rem;">Please respond to this ticket within 24 hours.</p>
        </div>
      `
    },
    support_confirmation: {
      subject: `Support Ticket Received: ${data.subject || 'Your Request'}`,
      html: `
        ${baseStyle}
          <h2 style="color: #28a745;">✅ Support Ticket Received</h2>
          <p>Hi ${data.userName || 'there'},</p>
          <p>We've received your support request and will get back to you within 24 hours.</p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Ticket ID:</strong> #${data.ticketId || 'N/A'}</p>
            <p><strong>Subject:</strong> ${data.subject || 'No subject'}</p>
            <p><strong>Status:</strong> Open</p>
          </div>
          <p>If you have any additional information to add to this ticket, please reply to this email.</p>
          <p>Thank you for using Wellness Synergy!</p>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #6c757d; font-size: 0.8rem;">
              This is an automated message. Please do not reply to this email directly.
            </p>
          </div>
        </div>
      `
    },
    support_response: {
      subject: `Support Ticket Update: ${data.subject || 'Your Request'}`,
      html: `
        ${baseStyle}
          <h2 style="color: #17a2b8;">📝 Support Ticket Update</h2>
          <p>Hi ${data.userName || 'there'},</p>
          <p>Your support ticket has been updated:</p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Ticket ID:</strong> #${data.ticketId || 'N/A'}</p>
            <p><strong>Subject:</strong> ${data.subject || 'No subject'}</p>
            <p><strong>Status:</strong> ${data.status || 'Open'}</p>
          </div>
          <div style="background: #fff; padding: 20px; border-left: 4px solid #17a2b8; margin: 20px 0;">
            <h4>Response:</h4>
            <p style="white-space: pre-wrap;">${data.response || 'No response provided'}</p>
          </div>
          <p>If you have any additional questions, please reply to this email.</p>
          <p style="color: #6c757d; font-size: 0.9rem;">From: Wellness Synergy</p>
        </div>
      `
    },
    welcome: {
      subject: `Welcome to Wellness Synergy!`,
      html: `
        ${baseStyle}
          <h2 style="color: #325341;">🌟 Welcome to Wellness Synergy!</h2>
          <p>Hi ${data.userName || 'there'},</p>
          <p>Welcome to your wellness journey! We're excited to help you achieve your health and fitness goals.</p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h4>Getting Started:</h4>
            <p>✅ Set up your profile</p>
            <p>✅ Connect Google Fit for automatic data sync</p>
            <p>✅ Create your first wellness goal</p>
            <p>✅ Configure your email notification preferences</p>
          </div>
          <p>Need help? Check out our <a href="/help" style="color: #325341;">Help & Support</a> section.</p>
          <p>Happy wellness journey!</p>
          <p style="color: #6c757d; font-size: 0.9rem;">From: Wellness Synergy</p>
        </div>
      `
    }
  };

  return templates[type] || templates.goal_reminder;
};

// Main send email function
export const sendEmail = async (to, type, data) => {
  try {
    console.log(`📧 Preparing email: ${type} to ${to}`);
    console.log(`📧 Email data received:`, {
      userName: data.userName,
      goalTitle: data.goalTitle,
      currentValue: data.currentValue,
      targetValue: data.targetValue,
      unit: data.unit
    });

    // Validate inputs
    if (!to || !type || !data) {
      const error = new Error('Missing required email parameters');
      console.error('❌ Email validation failed:', { to, type, dataKeys: Object.keys(data || {}) });
      throw error;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      const error = new Error('Invalid email format');
      console.error('❌ Invalid email format:', to);
      throw error;
    }

    const transporter = createTransporter();
    const template = getEmailTemplate(type, data);

    const mailOptions = {
      from: `"Wellness Synergy" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: template.subject,
      html: template.html
    };

    console.log(`📧 Sending email with subject: "${template.subject}"`);
    const result = await transporter.sendMail(mailOptions);

    console.log(`✅ Email sent successfully: ${result.messageId} to ${to}`);
    return result;
  } catch (error) {
    console.error('❌ Email sending failed:', {
      to,
      type,
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
};

// Verify email configuration
export const verifyEmailConfig = async () => {
  try {
    console.log('🔍 Verifying email configuration...');
    console.log('📧 Email user:', process.env.EMAIL_USER);
    console.log('📧 Email password set:', !!process.env.EMAIL_PASSWORD);

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.error('❌ Missing email credentials in environment variables');
      return false;
    }

    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email configuration verified successfully');
    return true;
  } catch (error) {
    console.error('❌ Email configuration verification failed:', {
      error: error.message,
      code: error.code,
      command: error.command
    });
    return false;
  }
};

// Send bulk emails (for notifications)
export const sendBulkEmails = async (emails) => {
  console.log(`📧 Sending ${emails.length} bulk emails...`);
  const results = [];

  for (const emailData of emails) {
    try {
      const result = await sendEmail(emailData.to, emailData.type, emailData.data);
      results.push({
        success: true,
        to: emailData.to,
        type: emailData.type,
        messageId: result.messageId
      });
      console.log(`✅ Bulk email sent to ${emailData.to}`);
    } catch (error) {
      console.error(`❌ Failed to send bulk email to ${emailData.to}:`, error.message);
      results.push({
        success: false,
        to: emailData.to,
        type: emailData.type,
        error: error.message
      });
    }
  }

  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  console.log(`📧 Bulk email results: ${successful} successful, ${failed} failed`);

  return results;
};

// Send notification email with retry logic
export const sendNotificationEmail = async (to, type, data, retries = 3) => {
  console.log(`📧 Attempting to send notification email: ${type} to ${to} (max ${retries} attempts)`);

  for (let i = 0; i < retries; i++) {
    try {
      const result = await sendEmail(to, type, data);
      console.log(`✅ Notification email sent on attempt ${i + 1}`);
      return result;
    } catch (error) {
      console.error(`❌ Attempt ${i + 1} failed for ${to}:`, error.message);

      if (i === retries - 1) {
        console.error(`❌ All ${retries} attempts failed for ${to}. Giving up.`);
        throw error;
      }

      // Exponential backoff: wait 1s, 2s, 4s, etc.
      const waitTime = 1000 * Math.pow(2, i);
      console.log(`⏳ Waiting ${waitTime}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
};

// Test email function - for debugging
export const sendTestEmail = async (to, testData = {}) => {
  console.log(`🧪 Sending test email to ${to}`);

  const defaultTestData = {
    userName: 'Test User',
    goalTitle: 'Test Goal',
    currentValue: 5,
    targetValue: 10,
    unit: 'steps',
    progressPercentage: 50,
    daysLeft: 7
  };

  const data = { ...defaultTestData, ...testData };

  try {
    const result = await sendEmail(to, 'goal_reminder', data);
    console.log(`✅ Test email sent successfully to ${to}`);
    return result;
  } catch (error) {
    console.error(`❌ Test email failed to ${to}:`, error.message);
    throw error;
  }
};
