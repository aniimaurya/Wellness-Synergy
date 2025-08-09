import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaCog, 
  FaUser, 
  FaBell, 
  FaLock, 
  FaDatabase, 
  FaEye,
  FaEyeSlash,
  FaTrash,
  FaDownload,
  FaGoogleDrive,
  FaShieldAlt,
  FaGlobe,
  FaPalette,
  FaSave,
  FaSpinner,
  FaEnvelope
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import axiosInstance from '../api/axiosInstance';
import EmailPreferences from '../components/EmailPreferences';

const SettingsSection = ({ icon, title, children }) => (
  <motion.div
    className="card-dashboard settings-section"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <div className="settings-header">
      <span className="text-primary settings-icon">{icon}</span>
      <h5 className="settings-title">{title}</h5>
    </div>
    <div className="settings-content">
      {children}
    </div>
  </motion.div>
);

const ToggleSwitch = ({ enabled, onChange, label, description }) => (
  <div className="toggle-setting">
    <div className="toggle-info">
      <label className="toggle-label">{label}</label>
      {description && <small className="text-muted">{description}</small>}
    </div>
    <div className="toggle-switch">
      <input
        type="checkbox"
        checked={enabled}
        onChange={onChange}
        className="toggle-input"
      />
      <span className="toggle-slider"></span>
    </div>
  </div>
);

function Settings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [message, setMessage] = useState('');
  
  // Profile Settings
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // App Settings
  const [appSettings, setAppSettings] = useState({
    darkMode: false,
    language: 'en',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    units: 'metric'
  });

  // General Notification Settings (separate from email preferences)
  const [notifications, setNotifications] = useState({
    pushNotifications: true,
    syncAlerts: true,
    browserNotifications: true
  });

  // Privacy Settings
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'private',
    dataSharing: false,
    analyticsOptOut: false,
    googleFitSync: user?.googleFitConnected || false
  });

  // Load existing settings
  useEffect(() => {
    loadUserSettings();
  }, []);

  const loadUserSettings = async () => {
    try {
      const response = await axiosInstance.get('/users/settings');
      if (response.data) {
        setAppSettings(prev => ({ ...prev, ...response.data.appSettings }));
        setNotifications(prev => ({ ...prev, ...response.data.notifications }));
        setPrivacy(prev => ({ ...prev, ...response.data.privacy }));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleProfileChange = (e) => {
    setProfile(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAppSettingChange = (key, value) => {
    setAppSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePrivacyChange = (key) => {
    setPrivacy(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const saveProfile = async () => {
    setLoading(true);
    try {
      const updateData = {
        name: profile.name,
        email: profile.email,
        bio: profile.bio
      };

      if (profile.newPassword) {
        if (profile.newPassword !== profile.confirmPassword) {
          setMessage('New passwords do not match');
          setTimeout(() => setMessage(''), 3000);
          return;
        }
        updateData.currentPassword = profile.currentPassword;
        updateData.newPassword = profile.newPassword;
      }

      const response = await axiosInstance.put('/users/profile', updateData);
      setMessage('Profile updated successfully!');
      
      // Clear password fields after successful update
      setProfile(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Error updating profile. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const saveSettings = async () => {
    setLoading(true);
    try {
      await axiosInstance.put('/users/settings', {
        appSettings,
        notifications,
        privacy
      });
      setMessage('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage('Error saving settings. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const exportData = async () => {
    try {
      const response = await axiosInstance.get('/users/export-data');
      const blob = new Blob([JSON.stringify(response.data, null, 2)], 
        { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wellness-data-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
      setMessage('Data exported successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error exporting data:', error);
      setMessage('Error exporting data. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const deleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      setMessage('Please type "DELETE" to confirm account deletion');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    if (!window.confirm('Are you absolutely sure? This action cannot be undone.')) {
      return;
    }

    try {
      await axiosInstance.delete('/users/account');
      setMessage('Account deleted successfully');
      // Redirect to login or home page
      window.location.href = '/login';
    } catch (error) {
      console.error('Error deleting account:', error);
      setMessage('Error deleting account. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const disconnectGoogleFit = async () => {
    try {
      await axiosInstance.delete('/health/google-fit/disconnect');
      setPrivacy(prev => ({ ...prev, googleFitSync: false }));
      setMessage('Google Fit disconnected successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error disconnecting Google Fit:', error);
      setMessage('Error disconnecting Google Fit');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const connectGoogleFit = async () => {
    try {
      window.open('/api/health/google-fit/auth', '_blank');
      setMessage('Redirecting to Google Fit authorization...');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error connecting Google Fit:', error);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <motion.div
        className="page-header mb-5"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="page-title">
          Settings
        </h1>
        <p className="page-subtitle">Manage your account, preferences, and privacy settings</p>
      </motion.div>

      {/* Global Message */}
      {message && (
        <motion.div 
          className={`alert ${message.includes('success') || message.includes('successfully') ? 'alert-success' : 'alert-danger'} mb-4`}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {message}
        </motion.div>
      )}

      {/* Profile Settings */}
      <SettingsSection icon={<FaUser />} title="Profile Information">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              placeholder="Enter your full name"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              name="email"
              value={profile.email}
              onChange={handleProfileChange}
              placeholder="Enter your email"
            />
          </div>
          <div className="col-12">
            <label className="form-label">Bio</label>
            <textarea
              className="form-control"
              name="bio"
              value={profile.bio}
              onChange={handleProfileChange}
              rows="3"
              placeholder="Tell us about yourself..."
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Current Password</label>
            <div className="input-group">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                name="currentPassword"
                value={profile.currentPassword}
                onChange={handleProfileChange}
                placeholder="Current password"
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          <div className="col-md-6">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-control"
              name="newPassword"
              value={profile.newPassword}
              onChange={handleProfileChange}
              placeholder="New password"
            />
          </div>
          <div className="col-12">
            <button
              className="btn btn-primary"
              onClick={saveProfile}
              disabled={loading}
            >
              {loading ? <FaSpinner className="fa-spin me-2" /> : <FaSave className="me-2" />}
              Save Profile
            </button>
          </div>
        </div>
      </SettingsSection>

      {/* Email Preferences - Using the component we built */}
      <EmailPreferences />

      {/* App Preferences */}
      <SettingsSection icon={<FaPalette />} title="App Preferences">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Language</label>
            <select
              className="form-control"
              value={appSettings.language}
              onChange={(e) => handleAppSettingChange('language', e.target.value)}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Timezone</label>
            <select
              className="form-control"
              value={appSettings.timezone}
              onChange={(e) => handleAppSettingChange('timezone', e.target.value)}
            >
              <option value="UTC">UTC</option>
              <option value="EST">Eastern Time</option>
              <option value="PST">Pacific Time</option>
              <option value="GMT">GMT</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Date Format</label>
            <select
              className="form-control"
              value={appSettings.dateFormat}
              onChange={(e) => handleAppSettingChange('dateFormat', e.target.value)}
            >
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Units</label>
            <select
              className="form-control"
              value={appSettings.units}
              onChange={(e) => handleAppSettingChange('units', e.target.value)}
            >
              <option value="metric">Metric (kg, km)</option>
              <option value="imperial">Imperial (lbs, miles)</option>
            </select>
          </div>
        </div>
      </SettingsSection>

      {/* Notification Settings */}
      <SettingsSection icon={<FaBell />} title="Notifications">
        <div className="notifications-grid">
          <ToggleSwitch
            enabled={notifications.pushNotifications}
            onChange={() => handleNotificationChange('pushNotifications')}
            label="Push Notifications"
            description="Browser notifications"
          />
          <ToggleSwitch
            enabled={notifications.syncAlerts}
            onChange={() => handleNotificationChange('syncAlerts')}
            label="Sync Alerts"
            description="Google Fit sync notifications"
          />
          <ToggleSwitch
            enabled={notifications.browserNotifications}
            onChange={() => handleNotificationChange('browserNotifications')}
            label="Browser Notifications"
            description="In-app notification alerts"
          />
        </div>
      </SettingsSection>

      {/* Privacy & Security */}
      <SettingsSection icon={<FaShieldAlt />} title="Privacy & Security">
        <div className="privacy-grid">
          <ToggleSwitch
            enabled={privacy.dataSharing}
            onChange={() => handlePrivacyChange('dataSharing')}
            label="Data Sharing"
            description="Share anonymized data for research"
          />
          <ToggleSwitch
            enabled={privacy.analyticsOptOut}
            onChange={() => handlePrivacyChange('analyticsOptOut')}
            label="Analytics Opt-out"
            description="Disable usage analytics"
          />
          
          <div className="google-fit-section">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <label className="form-label">Google Fit Integration</label>
                <small className="text-muted d-block">
                  {privacy.googleFitSync ? 'Connected' : 'Disconnected'}
                </small>
              </div>
              {privacy.googleFitSync ? (
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={disconnectGoogleFit}
                >
                  <FaGoogleDrive className="me-1" />
                  Disconnect
                </button>
              ) : (
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={connectGoogleFit}
                >
                  <FaGoogleDrive className="me-1" />
                  Connect
                </button>
              )}
            </div>
          </div>
        </div>
      </SettingsSection>

      {/* Data Management */}
      <SettingsSection icon={<FaDatabase />} title="Data Management">
        <div className="data-actions">
          <div className="action-item">
            <div className="action-info">
              <h6>Export Data</h6>
              <p className="text-muted">Download all your wellness data</p>
            </div>
            <button
              className="btn btn-outline-primary"
              onClick={exportData}
            >
              <FaDownload className="me-1" />
              Export
            </button>
          </div>
          
          <div className="action-item danger-zone">
            <div className="action-info">
              <h6 className="text-danger">Delete Account</h6>
              <p className="text-muted">Permanently delete your account and all data</p>
              <div className="mt-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Type 'DELETE' to confirm"
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                />
              </div>
            </div>
            <button
              className="btn btn-danger"
              onClick={deleteAccount}
              disabled={deleteConfirm !== 'DELETE'}
            >
              <FaTrash className="me-1" />
              Delete Account
            </button>
          </div>
        </div>
      </SettingsSection>

      {/* Save All Settings */}
      <motion.div
        className="settings-actions"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <button
          className="btn btn-primary btn-lg"
          onClick={saveSettings}
          disabled={loading}
          style={{
            background: 'linear-gradient(135deg, var(--primary), #60a389)',
            border: 'none',
            borderRadius: '25px',
            padding: '0.75rem 2rem',
            fontWeight: '600',
            boxShadow: '0 4px 15px rgba(50, 83, 65, 0.3)'
          }}
        >
          {loading ? <FaSpinner className="fa-spin me-2" /> : <FaSave className="me-2" />}
          Save All Settings
        </button>
      </motion.div>
    </div>
  );
}

export default Settings;
