import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaBullseye, 
  FaPlus, 
  FaTrophy, 
  FaCalendarAlt, 
  FaEdit, 
  FaFire,
  FaCheckCircle,
  FaClock,
  FaChartLine,
  FaExclamationTriangle,
  FaGoogle,
  FaSync,
  FaWalking,
  FaBolt,
  FaHeartbeat,
  FaWeight,
  FaRuler,
  FaSpinner,
  FaPlug,
  FaUnlink,
  FaTimesCircle
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';

// Professional Metric Card Component
const MetricCard = ({ icon, title, value, subtitle, color = "primary", trend, loading = false }) => {
  if (loading) {
    return (
      <motion.div
        className="card-dashboard metric-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="text-muted">Loading...</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="card-dashboard metric-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -8 }}
    >
      <div className="metric-header">
        <span className={`text-${color}`}>{icon}</span>
        <span className="ms-2">{title}</span>
      </div>
      
      <div className="metric-value-container">
        <div className={`metric-value text-${color}`}>
          {value}
          {trend && (
            <span className="trend-indicator ms-2">
              {trend}
            </span>
          )}
        </div>
      </div>
      
      {subtitle && (
        <div className="metric-subtitle">{subtitle}</div>
      )}
    </motion.div>
  );
};



// Enhanced Goal Card with Real-time Google Fit Integration
const GoalCard = ({ goal, onUpdateProgress, realtimeHealthData, isGoogleFitConnected }) => {
  const [updateValue, setUpdateValue] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [useManualEntry, setUseManualEntry] = useState(false);

  // Map goal units to Google Fit real-time data
  const getGoogleFitValue = () => {
    if (!isGoogleFitConnected || !realtimeHealthData) return null;
    
    const unitMapping = {
      'steps': realtimeHealthData.steps || 0,
      'calories': realtimeHealthData.calories || 0,
      'km': realtimeHealthData.distance || (realtimeHealthData.steps * 0.0008).toFixed(1),
      'minutes': Math.floor((realtimeHealthData.calories || 0) / 5), // Active minutes estimation
    };

    return unitMapping[goal.unit] || null;
  };

  const autoSyncValue = getGoogleFitValue();
  const canAutoSync = autoSyncValue !== null && ['steps', 'calories', 'km', 'minutes'].includes(goal.unit);

  // Auto-update progress when Google Fit data changes
  useEffect(() => {
    if (canAutoSync && !useManualEntry && autoSyncValue > goal.currentValue) {
      const newValue = Math.min(autoSyncValue, goal.targetValue);
      if (newValue !== goal.currentValue) {
        onUpdateProgress(goal._id, newValue);
      }
    }
  }, [autoSyncValue, canAutoSync, useManualEntry, goal._id, goal.currentValue, goal.targetValue, onUpdateProgress]);

  const progressPercentage = Math.min((goal.currentValue / goal.targetValue) * 100, 100);
  const deadlineDate = new Date(goal.deadline);
  const today = new Date();
  const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
  const isOverdue = daysLeft < 0;
  const isDeadlineNear = daysLeft <= 7 && daysLeft > 0;

  const getCategoryColor = (category) => {
    const colors = {
      'Fitness': 'primary',
      'Nutrition': 'success', 
      'Mental Health': 'info',
      'General': 'secondary'
    };
    return colors[category] || 'secondary';
  };

  const handleUpdateProgress = async () => {
    if (!updateValue || isUpdating) return;
    
    setIsUpdating(true);
    await onUpdateProgress(goal._id, parseInt(updateValue));
    setUpdateValue('');
    setIsUpdating(false);
  };

  const getProgressColor = () => {
    if (goal.status === 'Completed') return 'success';
    if (progressPercentage >= 75) return 'primary';
    if (progressPercentage >= 50) return 'warning';
    return 'danger';
  };

  const getHealthIcon = (unit) => {
    const icons = {
      'steps': <FaWalking />,
      'calories': <FaBolt />,
      'kg': <FaWeight />,
      'minutes': <FaClock />,
      'km': <FaRuler />,
      'bpm': <FaHeartbeat />
    };
    return icons[unit] || <FaBullseye />;
  };

  const getTimeSince = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    return `${Math.floor(minutes / 60)}h ago`;
  };

  return (
    <motion.div
      className="card-dashboard goal-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <div className="goal-header">
        <div className="goal-info">
          <div className="goal-title-row">
            <span className={`category-badge bg-${getCategoryColor(goal.category)}`}>
              {goal.category}
            </span>
            <h5 className="goal-title">
              {getHealthIcon(goal.unit)}
              <span className="ms-2">{goal.title}</span>
            </h5>
            {canAutoSync && (
              <div className="sync-indicators">
                <span className={`sync-badge ${isGoogleFitConnected ? 'connected' : 'disconnected'}`}>
                  <FaGoogle className="me-1" />
                  {isGoogleFitConnected ? 'Auto-sync' : 'Manual'}
                </span>
                {isGoogleFitConnected && realtimeHealthData?.lastSync && (
                  <small className="text-muted d-block">
                    Last updated: {getTimeSince(realtimeHealthData.lastSync)}
                  </small>
                )}
              </div>
            )}
          </div>
          <p className="goal-description">{goal.description}</p>
        </div>
        
        <div className="goal-status">
          <div className="status-badges">
            <span className={`status-badge ${goal.status.toLowerCase()}`}>
              {goal.status === 'Completed' && <FaCheckCircle className="me-1" />}
              {goal.status === 'Active' && <FaClock className="me-1" />}
              {goal.status}
            </span>
            
            {isDeadlineNear && !isOverdue && (
              <span className="deadline-badge near">
                <FaExclamationTriangle className="me-1" />
                Due Soon
              </span>
            )}
            
            {isOverdue && goal.status !== 'Completed' && (
              <span className="deadline-badge overdue">
                <FaExclamationTriangle className="me-1" />
                Overdue
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="goal-progress-section">
        <div className="progress-info">
          <div className="progress-stats">
            <span className="current-progress">
              <strong>{goal.currentValue}</strong> / {goal.targetValue} {goal.unit}
              {canAutoSync && autoSyncValue && (
                <small className="text-muted ms-2">
                  (Live: {autoSyncValue} {goal.unit})
                </small>
              )}
            </span>
            <span className={`progress-percentage text-${getProgressColor()}`}>
              {Math.round(progressPercentage)}%
            </span>
          </div>
          
          <div className="progress-bar-container">
            <div className="progress enhanced-progress">
              <motion.div
                className={`progress-bar bg-${getProgressColor()}`}
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>

        <div className="goal-actions">
          <div className="deadline-info">
            <FaCalendarAlt className="me-1" />
            <small>
              {isOverdue ? 
                `Overdue by ${Math.abs(daysLeft)} days` :
                `${daysLeft} days left`
              }
            </small>
          </div>
          
          {goal.status === 'Active' && (
            <div className="update-progress">
              {canAutoSync && (
                <div className="sync-toggle mb-2">
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`manual-${goal._id}`}
                      checked={useManualEntry}
                      onChange={(e) => setUseManualEntry(e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor={`manual-${goal._id}`}>
                      Manual entry
                    </label>
                  </div>
                </div>
              )}
              
              {(useManualEntry || !canAutoSync) && (
                <div className="input-group">
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Update"
                    value={updateValue}
                    onChange={(e) => setUpdateValue(e.target.value)}
                    min="0"
                    max={goal.targetValue}
                    onKeyPress={(e) => e.key === 'Enter' && handleUpdateProgress()}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleUpdateProgress}
                    disabled={!updateValue || isUpdating}
                  >
                    {isUpdating ? (
                      <div className="spinner-border spinner-border-sm" />
                    ) : (
                      <FaEdit />
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Google Fit Connection Component (same as Dashboard)
const GoogleFitConnection = ({ isConnected, onConnect, onDisconnect, connecting, disconnecting }) => {
  if (isConnected) {
    return (
      <div className="d-flex align-items-center justify-content-center mb-3">
        <div className="alert alert-success d-flex align-items-center justify-content-between mb-0 w-100" role="alert">
          <div>
            <FaCheckCircle className="me-2" />
            <strong>Google Fit Connected</strong>
          </div>
          <button
            className="btn btn-outline-danger btn-sm"
            onClick={onDisconnect}
            disabled={disconnecting}
          >
            {disconnecting ? (
              <>
                <FaSpinner className="me-1 fa-spin" />
                Disconnecting...
              </>
            ) : (
              <>
                <FaUnlink className="me-1" />
                Disconnect
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center mb-4">
      <div className="alert alert-warning d-flex align-items-center justify-content-center mb-3" role="alert">
        <FaExclamationTriangle className="me-2" />
        <span>Connect Google Fit to auto-sync your health goals</span>
      </div>
      <button
        className="btn btn-primary btn-lg"
        onClick={onConnect}
        disabled={connecting}
        style={{
          background: "linear-gradient(135deg, var(--primary), #60a389)",
          border: "none",
          borderRadius: "25px",
          padding: "0.75rem 2rem",
          fontWeight: "600",
          boxShadow: "0 4px 15px rgba(50, 83, 65, 0.3)",
        }}
      >
        {connecting ? (
          <>
            <FaSpinner className="me-2 fa-spin" />
            Connecting...
          </>
        ) : (
          <>
            <FaPlug className="me-2" />
            Connect Google Fit
          </>
        )}
      </button>
    </div>
  );
};

// Enhanced Units with Health Metrics
const HEALTH_UNITS = [
  { value: 'steps', label: 'Steps', autoSync: true, icon: <FaWalking /> },
  { value: 'calories', label: 'Calories', autoSync: true, icon: <FaBolt /> },
  { value: 'kg', label: 'Kilograms', autoSync: false, icon: <FaWeight /> },
  { value: 'minutes', label: 'Minutes', autoSync: true, icon: <FaClock /> },
  { value: 'km', label: 'Kilometers', autoSync: true, icon: <FaRuler /> },
  { value: 'hours', label: 'Hours', autoSync: false },
  { value: 'days', label: 'Days', autoSync: false },
  { value: 'times', label: 'Times', autoSync: false },
  { value: 'glasses', label: 'Glasses', autoSync: false },
  { value: 'lbs', label: 'Pounds', autoSync: false }
];

function Goals() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [form, setForm] = useState({
    title: '',
    description: '',
    targetValue: '',
    unit: '',
    category: 'Fitness',
    deadline: ''
  });

  const categories = ['Fitness', 'Nutrition', 'Mental Health', 'General'];

  // Health Status Query (same as Dashboard)
  const { data: healthStatus } = useQuery({
    queryKey: ["healthStatus"],
    queryFn: async () => {
      const response = await axiosInstance.get("/health/status");
      return response.data;
    },
    refetchInterval: 30000,
    retry: 3,
    onError: (error) => {
      console.error("Health status fetch failed:", error);
    }
  });

  // Real-time Health Data Query (same as Dashboard)
  const { data: realtimeHealthData } = useQuery({
    queryKey: ["realtimeHealthData"],
    queryFn: async () => {
      const response = await axiosInstance.get("/health/realtime");
      return response.data;
    },
    refetchInterval: 15000,
    enabled: healthStatus?.googleFit?.connected,
    retry: 2,
  });

  // Google Fit Connection Handlers (same as Dashboard)
  const connectGoogleFit = async () => {
    setConnecting(true);
    setSyncMessage("");
    
    try {
      const response = await axiosInstance.get("/health/google-fit/auth");
      if (response.data.authUrl) {
        const popup = window.open(response.data.authUrl, "googlefit", "width=500,height=600");
        
        const checkClosed = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkClosed);
            setConnecting(false);
            queryClient.invalidateQueries(['healthStatus']);
            queryClient.invalidateQueries(['realtimeHealthData']);
            setSyncMessage("Google Fit connected successfully!");
          }
        }, 1000);
      }
    } catch (error) {
      console.error("Failed to get auth URL:", error);
      setConnecting(false);
      setSyncMessage("Failed to connect to Google Fit. Please try again.");
    }
  };

  const disconnectGoogleFit = async () => {
    if (!window.confirm("Are you sure you want to disconnect Google Fit? This will stop real-time goal synchronization.")) {
      return;
    }

    setDisconnecting(true);
    setSyncMessage("");
    
    try {
      const response = await axiosInstance.delete("/health/google-fit/disconnect");
      if (response.data.success) {
        queryClient.invalidateQueries(['healthStatus']);
        queryClient.invalidateQueries(['realtimeHealthData']);
        setSyncMessage("Google Fit disconnected successfully!");
      }
    } catch (error) {
      console.error("Failed to disconnect Google Fit:", error);
      setSyncMessage("Failed to disconnect Google Fit. Please try again.");
    } finally {
      setDisconnecting(false);
    }
  };

  const syncFitnessData = async () => {
    setSyncLoading(true);
    setSyncMessage("");
    
    try {
      const response = await axiosInstance.post("/health/google-fit/sync");
      if (response.data.success) {
        const { steps, calories, activities } = response.data.data;
        setSyncMessage(`Synced ${steps} steps, ${calories} calories, and ${activities} activities`);
        
        queryClient.invalidateQueries(['realtimeHealthData']);
        queryClient.invalidateQueries(['healthStatus']);
      }
    } catch (error) {
      console.error("Sync failed:", error);
      setSyncMessage("Sync failed. Please try again.");
    } finally {
      setSyncLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await axiosInstance.post('/goals', {
        ...form,
        autoSync: HEALTH_UNITS.find(u => u.value === form.unit)?.autoSync || false
      });
      setGoals(prev => [res.data, ...prev]);
      setForm({
        title: '',
        description: '',
        targetValue: '',
        unit: '',
        category: 'Fitness',
        deadline: ''
      });
      setShowForm(false);
      console.log('Goal created successfully!');
    } catch (err) {
      console.error('Error creating goal:', err);
      alert('Error creating goal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (goalId, newProgress) => {
    try {
      const res = await axiosInstance.put(`/goals/${goalId}/progress`, {
        currentValue: newProgress
      });
      
      setGoals(prev => prev.map(goal => 
        goal._id === goalId ? res.data : goal
      ));
      
      if (res.data.status === 'Completed') {
        console.log('🎉 Congratulations! Goal completed!');
      }
    } catch (err) {
      console.error('Error updating progress:', err);
      alert('Error updating progress.');
    }
  };

  const fetchGoals = async () => {
    try {
      const res = await axiosInstance.get('/goals');
      setGoals(res.data);
    } catch (err) {
      console.error('Error fetching goals:', err);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);


  // Memoized statistics with real-time data integration
  const stats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter(g => g.status === 'Completed').length;
    const active = goals.filter(g => g.status === 'Active').length;
    const avgProgress = total > 0 ? 
      goals.reduce((sum, goal) => {
        const progress = Math.min((goal.currentValue / goal.targetValue) * 100, 100);
        return sum + progress;
      }, 0) / total : 0;
    
    const completionRate = total > 0 ? (completed / total) * 100 : 0;
    const autoSyncGoals = goals.filter(g => 
      HEALTH_UNITS.find(u => u.value === g.unit)?.autoSync && 
      healthStatus?.googleFit?.connected
    ).length;
    
    return { 
      total, 
      completed, 
      active, 
      avgProgress: Math.round(avgProgress),
      completionRate: Math.round(completionRate),
      autoSyncGoals
    };
  }, [goals, healthStatus]);

  const isConnected = healthStatus?.googleFit?.connected;

  return (
    <div className="dashboard-container">
      {/* Enhanced Header */}
      <motion.div
        className="page-header mb-5"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">Your Goals</h1>
            <p className="page-subtitle">Set targets, track progress, and achieve greatness with real-time data</p>
          </div>
          <button
            className="btn btn-primary btn-lg add-goal-btn"
            onClick={() => setShowForm(!showForm)}
            style={{
              background: 'linear-gradient(135deg, var(--primary), #60a389)',
              border: 'none',
              borderRadius: '25px',
              padding: '0.75rem 2rem',
              fontWeight: '600',
              boxShadow: '0 4px 15px rgba(50, 83, 65, 0.3)'
            }}
          >
            <FaPlus className="me-2" />
            {showForm ? 'Cancel' : 'New Goal'}
          </button>
        </div>
      </motion.div>

      {/* Google Fit Connection */}
      <GoogleFitConnection 
        isConnected={isConnected}
        onConnect={connectGoogleFit}
        onDisconnect={disconnectGoogleFit}
        connecting={connecting}
        disconnecting={disconnecting}
      />

      {/* Sync Message */}
      {syncMessage && (
        <div className="text-center mb-4">
          <div className={`alert ${syncMessage.includes('failed') || syncMessage.includes('Failed') ? 'alert-danger' : 'alert-success'} d-inline-block`}>
            {syncMessage}
          </div>
        </div>
      )}

      {/* Goals Statistics with Real-time Integration */}
      <div className="dashboard-row mb-4">
        <MetricCard
          icon={<FaBullseye />}
          title="Total Goals"
          value={stats.total}
          subtitle="Goals created"
          color="primary"
        />
        
        <MetricCard
          icon={<FaTrophy />}
          title="Completed"
          value={stats.completed}
          subtitle={`${stats.completionRate}% success rate`}
          color="success"
        />
        
        <MetricCard
          icon={<FaFire />}
          title="Active Goals"
          value={stats.active}
          subtitle={`${stats.autoSyncGoals} auto-syncing`}
          color="warning"
        />
        
        <MetricCard
          icon={<FaChartLine />}
          title="Avg Progress"
          value={`${stats.avgProgress}%`}
          subtitle="Overall completion"
          color="info"
        />
      </div>

      

      {/* Real-time Health Metrics Summary */}
      {isConnected && realtimeHealthData && (
        <div className="dashboard-row mb-4">
          <MetricCard
            icon={<FaWalking />}
            title="Today's Steps"
            value={realtimeHealthData.steps?.toLocaleString() || 0}
            subtitle="Real-time from Google Fit"
            color="primary"
          />
          
          <MetricCard
            icon={<FaBolt />}
            title="Calories Burned"
            value={realtimeHealthData.calories || 0}
            subtitle="Real-time from Google Fit"
            color="danger"
          />
          
          <MetricCard
            icon={<FaRuler />}
            title="Distance"
            value={`${(realtimeHealthData.steps * 0.0008 || 0).toFixed(1)} km`}
            subtitle="Calculated from steps"
            color="success"
          />
          
          <MetricCard
            icon={<FaClock />}
            title="Active Minutes"
            value={Math.floor((realtimeHealthData.calories || 0) / 5)}
            subtitle="Estimated from calories"
            color="info"
          />
        </div>
      )}

      {/* Enhanced Goal Creation Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            className="dashboard-row-full mb-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="card-dashboard">
              <div className="metric-header">
                <FaPlus className="text-primary" />
                <span className="ms-2">Create New Goal</span>
              </div>
              
              <form onSubmit={handleSubmit} className="goal-form">
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label">Goal Title</label>
                    <input
                      type="text"
                      className="form-control"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g., Walk 10,000 steps daily, Burn 500 calories"
                      required
                    />
                  </div>
                  
                  <div className="col-md-4">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-12">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Describe your goal in detail and why it's important to you..."
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Target Value</label>
                    <input
                      type="number"
                      className="form-control"
                      name="targetValue"
                      value={form.targetValue}
                      onChange={handleChange}
                      placeholder="e.g., 10000"
                      min="1"
                      required
                    />
                  </div>
                  
                  <div className="col-md-4">
                    <label className="form-label">Unit</label>
                    <select
                      className="form-control"
                      name="unit"
                      value={form.unit}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select unit</option>
                      {HEALTH_UNITS.map(unit => (
                        <option key={unit.value} value={unit.value}>
                          {unit.label} {unit.autoSync && isConnected && '(Auto-sync)'}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-md-4">
                    <label className="form-label">Deadline</label>
                    <input
                      type="date"
                      className="form-control"
                      name="deadline"
                      value={form.deadline}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  
                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-primary w-100"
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
                      {loading ? 'Creating Goal...' : 'Create Goal'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      

      {/* Enhanced Goals List */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        <div className="section-header mb-4">
          <h3 className="section-title">Your Goals</h3>
          {stats.autoSyncGoals > 0 && (
            <span className="badge bg-success">
              <FaSync className="me-1" />
              {stats.autoSyncGoals} Auto-syncing
            </span>
          )}
        </div>
        
        {goals.length === 0 ? (
          <div className="card-dashboard text-center empty-state">
            <FaBullseye className="empty-icon mb-3" />
            <h5>No goals set yet</h5>
            <p className="text-muted mb-4">Start your journey by creating your first goal!</p>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => setShowForm(true)}
              style={{
                background: 'linear-gradient(135deg, var(--primary), #60a389)',
                border: 'none',
                borderRadius: '25px',
                padding: '0.75rem 2rem',
                fontWeight: '600',
                boxShadow: '0 4px 15px rgba(50, 83, 65, 0.3)'
              }}
            >
              <FaPlus className="me-2" />
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div className="goals-grid">
            <AnimatePresence>
              {goals.map((goal) => (
                <GoalCard
                  key={goal._id}
                  goal={goal}
                  onUpdateProgress={updateProgress}
                  realtimeHealthData={realtimeHealthData}
                  isGoogleFitConnected={isConnected}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}




export default Goals;
