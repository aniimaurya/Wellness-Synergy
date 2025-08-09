import { useEffect, useState, useMemo } from 'react';
import { FaDumbbell, FaFire, FaClock, FaTrophy, FaTrash, FaPlus, FaCalendarAlt } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '../api/axiosInstance';

// Professional Metric Card Component
const MetricCard = ({ icon, title, value, subtitle, color = "primary" }) => (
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
      <div className={`metric-value text-${color}`}>{value}</div>
    </div>
    
    {subtitle && (
      <div className="metric-subtitle">{subtitle}</div>
    )}
  </motion.div>
);

// Enhanced Workout Card Component
const WorkoutCard = ({ activity, onDelete, deleteLoading }) => (
  <motion.div
    className="card-dashboard workout-card"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.3 }}
    whileHover={{ y: -4 }}
  >
    <div className="d-flex justify-content-between align-items-start">
      <div className="d-flex align-items-start flex-grow-1">
        <div className="workout-icon me-3">
          <FaDumbbell className="text-primary" style={{ fontSize: '1.5rem' }} />
        </div>
        <div className="flex-grow-1">
          <div className="workout-header mb-2">
            <span className="workout-type-badge">{activity.type}</span>
            <span className="workout-duration">{activity.duration} min</span>
          </div>
          <div className="workout-stats mb-2">
            <div className="stat-item">
              <FaFire className="text-danger me-1" />
              <strong>{activity.calories} cal</strong>
            </div>
          </div>
          {activity.notes && (
            <div className="workout-notes">
              <em>"{activity.notes}"</em>
            </div>
          )}
        </div>
      </div>
      
      <div className="workout-actions">
        <div className="workout-date text-end mb-2">
          <small className="text-muted d-block">
            {activity.date ? 
              new Date(activity.date).toLocaleDateString() : 
              new Date(activity.createdAt).toLocaleDateString()
            }
          </small>
          <small className="text-muted">
            {new Date(activity.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </small>
        </div>
        
        <button
          className="btn btn-outline-danger btn-sm delete-btn"
          onClick={() => onDelete(activity._id, activity.type)}
          disabled={deleteLoading === activity._id}
          title="Delete workout"
        >
          {deleteLoading === activity._id ? (
            <div className="spinner-border spinner-border-sm" role="status">
              <span className="visually-hidden">Deleting...</span>
            </div>
          ) : (
            <FaTrash />
          )}
        </button>
      </div>
    </div>
  </motion.div>
);

function Fitness() {
  const [form, setForm] = useState({
    type: "",
    duration: "",
    calories: "",
    notes: "",
    date: new Date().toISOString().split('T')[0]
  });

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const workoutTypes = [
    'Running', 'Cycling', 'Swimming', 'Weightlifting', 'Yoga', 'Pilates',
    'CrossFit', 'Boxing', 'Dancing', 'Walking', 'Hiking', 'Other'
  ];

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await axiosInstance.post("/fitness", form);
      setActivities(prev => [res.data, ...prev]);
      setForm({ 
        type: "", 
        duration: "", 
        calories: "", 
        notes: "",
        date: new Date().toISOString().split('T')[0]
      });
      setShowForm(false);
      console.log("Workout logged successfully!");
    } catch (err) {
      console.error("Error logging workout", err);
      alert("Error logging workout. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (activityId, activityType) => {
    if (!window.confirm(`Are you sure you want to delete this ${activityType} workout?`)) {
      return;
    }

    setDeleteLoading(activityId);
    
    try {
      await axiosInstance.delete(`/fitness/${activityId}`);
      setActivities(prev => prev.filter(activity => activity._id !== activityId));
      console.log("Workout deleted successfully!");
    } catch (err) {
      console.error("Error deleting workout", err);
      alert("Error deleting workout. Please try again.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const fetchActivities = async () => {
    try {
      const res = await axiosInstance.get("/fitness");
      setActivities(res.data);
    } catch (err) {
      console.error("Error fetching workouts", err);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // FIXED: Simple string-based date comparison for today's metrics
  const todaysMetrics = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]; // "2025-07-15"
    
    const todaysWorkouts = activities.filter(activity => {
      return activity.date === today;
    });

    return {
      workouts: todaysWorkouts.length,
      duration: todaysWorkouts.reduce((total, activity) => total + Number(activity.duration || 0), 0),
      calories: todaysWorkouts.reduce((total, activity) => total + Number(activity.calories || 0), 0)
    };
  }, [activities]);

  const weeklyStats = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const oneWeekAgoStr = oneWeekAgo.toISOString().split('T')[0];
    
    const weeklyActivities = activities.filter(activity => {
      return activity.date >= oneWeekAgoStr;
    });

    return {
      workouts: weeklyActivities.length,
      totalDuration: weeklyActivities.reduce((sum, activity) => sum + Number(activity.duration || 0), 0),
      totalCalories: weeklyActivities.reduce((sum, activity) => sum + Number(activity.calories || 0), 0)
    };
  }, [activities]);

  const favoriteWorkout = useMemo(() => {
    if (activities.length === 0) return 'None';
    
    const workoutCounts = {};
    activities.forEach(activity => {
      workoutCounts[activity.type] = (workoutCounts[activity.type] || 0) + 1;
    });
    
    return Object.keys(workoutCounts).reduce((a, b) => 
      workoutCounts[a] > workoutCounts[b] ? a : b, 'None'
    );
  }, [activities]);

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
            <h1 className="page-title">
              Fitness Tracker
            </h1>
            <p className="page-subtitle">Track your workouts and monitor your progress</p>
          </div>
          <button
            className="btn btn-primary btn-lg add-workout-btn"
            onClick={() => setShowForm(!showForm)}
            style={{
              background: 'linear-gradient(135deg, var(--primary), #60a389)',
              border: 'none',
              borderRadius: '25px',
              padding: '0.75rem 2rem',
              fontWeight: '600',
              boxShadow: '0 4px 15px rgba(50, 83, 65, 0.3)',
              
              
            }}
          >
            <FaPlus className="me-2" />
            {showForm ? 'Cancel' : 'Log Workout'}
          </button>
        </div>
      </motion.div>

      {/* Today's Summary - Dashboard Style */}
      <div className="dashboard-row mb-4">
        <MetricCard
          icon={<FaDumbbell />}
          title="Today's Workouts"
          value={todaysMetrics.workouts}
          subtitle="Sessions completed"
          color="primary"
        />
        
        <MetricCard
          icon={<FaClock />}
          title="Total Duration"
          value={`${todaysMetrics.duration}`}
          subtitle="Minutes exercised"
          color="success"
        />
        
        <MetricCard
          icon={<FaFire />}
          title="Calories Burned"
          value={todaysMetrics.calories}
          subtitle="Energy expended"
          color="danger"
        />
        
        <MetricCard
          icon={<FaTrophy />}
          title="Favorite Workout"
          value={favoriteWorkout}
          subtitle="Most frequent activity"
          color="warning"
        />
      </div>

      {/* Weekly Progress Card */}
      <div className="dashboard-row-full mb-4">
        <motion.div
          className="card-dashboard"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="metric-header">
            <FaCalendarAlt className="text-primary" />
            <span className="ms-2">Weekly Progress</span>
          </div>
          
          <div className="metric-value-container">
            <div className="weekly-stats-container">
              <div className="weekly-stat-item">
                <div className="stat-value text-primary">{weeklyStats.workouts}</div>
                <div className="stat-label">Total Workouts</div>
              </div>
              <div className="weekly-stat-item">
                <div className="stat-value text-success">{weeklyStats.totalDuration}</div>
                <div className="stat-label">Minutes Exercised</div>
              </div>
              <div className="weekly-stat-item">
                <div className="stat-value text-danger">{weeklyStats.totalCalories}</div>
                <div className="stat-label">Calories Burned</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Enhanced Workout Form */}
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
                <span className="ms-2">Log New Workout</span>
              </div>
              
              <form onSubmit={handleSubmit} className="workout-form">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Workout Date</label>
                    <input
                      type="date"
                      name="date"
                      className="form-control"
                      value={form.date}
                      onChange={handleChange}
                      max={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label">Workout Type</label>
                    <select
                      className="form-control"
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select workout type</option>
                      {workoutTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label">Duration (minutes)</label>
                    <input
                      type="number"
                      name="duration"
                      className="form-control"
                      value={form.duration}
                      onChange={handleChange}
                      placeholder="e.g., 30"
                      min="1"
                      required
                    />
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label">Calories Burned</label>
                    <input
                      type="number"
                      name="calories"
                      className="form-control"
                      value={form.calories}
                      onChange={handleChange}
                      placeholder="e.g., 250"
                      min="1"
                      required
                    />
                  </div>
                  
                  <div className="col-12">
                    <label className="form-label">Notes (Optional)</label>
                    <textarea
                      className="form-control"
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      rows="3"
                      placeholder="How did the workout feel? Any achievements or observations..."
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
                      {loading ? "Logging Workout..." : "Log Workout"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Workout History */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        <div className="section-header mb-4">
          <h3 className="section-title">
           
            Workout History
          </h3>
        </div>
        
        {activities.length === 0 ? (
          <div className="card-dashboard text-center empty-state">
            <FaDumbbell className="empty-icon mb-3" />
            <h5>No workouts logged yet</h5>
            <p className="text-muted">Start your fitness journey by logging your first workout!</p>
          </div>
        ) : (
          <div className="workout-history-grid">
            <AnimatePresence>
              {activities.map((activity, index) => (
                <WorkoutCard
                  key={activity._id || index}
                  activity={activity}
                  onDelete={handleDelete}
                  deleteLoading={deleteLoading}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default Fitness;
