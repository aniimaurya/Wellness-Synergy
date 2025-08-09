// components/EmailPreferences.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaEnvelope, FaSave, FaBell } from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

const EmailPreferences = () => {
  const [preferences, setPreferences] = useState({
    enabled: true,
    goalReminders: true,
    goalCompletions: true,
    deadlineAlerts: true,
    healthMilestones: true,
    dailySummary: false
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [testingEmail, setTestingEmail] = useState(false);

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      const response = await axiosInstance.get('/users/email-preferences');
      setPreferences(response.data);
    } catch (error) {
      console.error('Error fetching email preferences:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await axiosInstance.put('/users/email-preferences', preferences);
      setMessage('Email preferences updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to update email preferences');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    setPreferences(prev => {
      const newPrefs = {
        ...prev,
        [key]: !prev[key]
      };
      
      // If main email is disabled, disable all sub-preferences
      if (key === 'enabled' && !newPrefs.enabled) {
        return {
          ...newPrefs,
          goalReminders: false,
          goalCompletions: false,
          deadlineAlerts: false,
          healthMilestones: false,
          dailySummary: false
        };
      }
      
      return newPrefs;
    });
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    try {
      const response = await axiosInstance.post('/users/test-email-basic');
      setMessage('Test email sent successfully! Check your inbox and spam folder.');
    } catch (error) {
      console.error('Test email failed:', error);
      setMessage(`Failed to send test email: ${error.response?.data?.message || error.message}`);
    } finally {
      setTestingEmail(false);
    }
    setTimeout(() => setMessage(''), 5000);
  };

  return (
    <motion.div
      className="card-dashboard"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="metric-header">
        <FaEnvelope className="text-primary" />
        <span className="ms-2">Email Notification Preferences</span>
      </div>

      <div className="preferences-content">
        <div className="preference-item">
          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              checked={preferences.enabled}
              onChange={() => handleToggle('enabled')}
            />
            <label className="form-check-label">
              <strong>Enable Email Notifications</strong>
              <small className="text-muted d-block">
                Master switch for all email notifications
              </small>
            </label>
          </div>
        </div>

        {preferences.enabled && (
          <div className="preference-group">
            <h6 className="mb-3">Notification Types</h6>
                        
            <div className="preference-item">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={preferences.goalReminders}
                  onChange={() => handleToggle('goalReminders')}
                />
                <label className="form-check-label">
                  Goal Progress Reminders
                  <small className="text-muted d-block">
                    When you're behind on your goals
                  </small>
                </label>
              </div>
            </div>

            <div className="preference-item">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={preferences.goalCompletions}
                  onChange={() => handleToggle('goalCompletions')}
                />
                <label className="form-check-label">
                  Goal Completions
                  <small className="text-muted d-block">
                    When you complete a goal
                  </small>
                </label>
              </div>
            </div>

            <div className="preference-item">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={preferences.deadlineAlerts}
                  onChange={() => handleToggle('deadlineAlerts')}
                />
                <label className="form-check-label">
                  Deadline Alerts
                  <small className="text-muted d-block">
                    Reminders about upcoming deadlines
                  </small>
                </label>
              </div>
            </div>

            <div className="preference-item">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={preferences.healthMilestones}
                  onChange={() => handleToggle('healthMilestones')}
                />
                <label className="form-check-label">
                  Health Milestones
                  <small className="text-muted d-block">
                    Step and calorie achievements
                  </small>
                </label>
              </div>
            </div>

            <div className="preference-item">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={preferences.dailySummary}
                  onChange={() => handleToggle('dailySummary')}
                />
                <label className="form-check-label">
                  Daily Summary
                  <small className="text-muted d-block">
                    Daily wellness report (sent at 8 PM)
                  </small>
                </label>
              </div>
            </div>
          </div>
        )}

        {message && (
          <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'} mt-3`}>
            {message}
          </div>
        )}

        <div className="mt-4">
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'Saving...' : (
              <>
                <FaSave className="me-2" />
                Save Preferences
              </>
            )}
          </button>

          <button
            className="btn btn-outline-primary ms-2"
            onClick={handleTestEmail}
            disabled={testingEmail || !preferences.enabled}
            title={!preferences.enabled ? "Enable email notifications first" : "Send a test email"}
          >
            {testingEmail ? (
              <>
                <div className="spinner-border spinner-border-sm me-2" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                Sending...
              </>
            ) : (
              <>
                <FaBell className="me-2" />
                Send Test Email
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default EmailPreferences;
