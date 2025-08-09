import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaLeaf, 
  FaChartLine, 
  FaTrash, 
  FaPlus,
  FaHeart,
  FaBrain,
  FaCalendarAlt,
  FaSmile,
  FaMeh,
  FaFrown,
  FaSadTear
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

// Professional Metric Card Component
const MetricCard = ({ icon, title, value, subtitle, color = "primary", trend }) => (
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

// Enhanced Mood Entry Card Component
const MoodEntryCard = ({ entry, onDelete, deleteLoading, moodOptions }) => {
  const moodOption = moodOptions.find(opt => opt.emoji === entry.mood);
  
  return (
    <motion.div
      className="card-dashboard mood-entry-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
    >
      <div className="mood-entry-content">
        <div className="mood-entry-header">
          <div className="mood-display">
            <div 
              className="mood-emoji-large"
              style={{ 
                background: `linear-gradient(135deg, ${moodOption?.color || '#6c757d'}, ${moodOption?.color || '#6c757d'}20)`
              }}
            >
              {entry.mood}
            </div>
            <div className="mood-info">
              <span className={`mood-label bg-${getMoodColorClass(entry.mood)}`}>
                {moodOption?.label || 'Unknown'}
              </span>
              <small className="mood-intensity">
                Intensity: {getMoodIntensity(entry.mood)}/5
              </small>
            </div>
          </div>
          
          <div className="mood-actions">
            <div className="mood-date">
              <small className="text-muted d-block">
                {entry.date ? 
                  new Date(entry.date).toLocaleDateString() : 
                  new Date(entry.createdAt).toLocaleDateString()
                }
              </small>
              <small className="text-muted">
                {new Date(entry.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </small>
            </div>
            
            <button
              className="btn btn-outline-danger btn-sm delete-btn"
              onClick={() => onDelete(entry._id, entry.mood)}
              disabled={deleteLoading === entry._id}
              title="Delete mood entry"
            >
              {deleteLoading === entry._id ? (
                <div className="spinner-border spinner-border-sm" />
              ) : (
                <FaTrash />
              )}
            </button>
          </div>
        </div>

        {entry.notes && (
          <div className="mood-notes">
            <p>"{entry.notes}"</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Helper functions
const getMoodColorClass = (emoji) => {
  const colorMap = {
    '😊': 'success',
    '😐': 'secondary',
    '😔': 'warning',
    '😰': 'danger'
  };
  return colorMap[emoji] || 'secondary';
};

const getMoodIntensity = (emoji) => {
  const intensityMap = {
    '😊': 5,
    '😐': 3,
    '😔': 2,
    '😰': 1
  };
  return intensityMap[emoji] || 3;
};

function MentalHealth() {
  const [form, setForm] = useState({
    mood: "",
    notes: "",
    date: new Date().toISOString().split('T')[0]
  });

  const [moodEntries, setMoodEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [selectedMood, setSelectedMood] = useState("");
  const [showForm, setShowForm] = useState(false);

  const moodOptions = [
    { 
      emoji: '😊', 
      label: 'Happy', 
      color: '#60a389',
      description: 'Feeling great and positive'
    },
    { 
      emoji: '😐', 
      label: 'Neutral', 
      color: '#c2dacd',
      description: 'Feeling balanced and calm'
    },
    { 
      emoji: '😔', 
      label: 'Sad', 
      color: '#8caba5',
      description: 'Feeling down or melancholy'
    },
    { 
      emoji: '😰', 
      label: 'Anxious', 
      color: '#b4a5a5',
      description: 'Feeling worried or stressed'
    }
  ];

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    setForm(prev => ({ ...prev, mood }));
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.mood) {
      alert("Please select a mood before submitting.");
      return;
    }

    setLoading(true);
    
    try {
      const res = await axiosInstance.post("/mood", form);
      setMoodEntries(prev => [res.data, ...prev]);
      setForm({ 
        mood: "", 
        notes: "",
        date: new Date().toISOString().split('T')[0]
      });
      setSelectedMood("");
      setShowForm(false);
      console.log("Mood logged successfully!");
    } catch (err) {
      console.error("Error logging mood:", err);
      alert("Error logging mood. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (entryId, moodEmoji) => {
    const moodLabel = moodOptions.find(opt => opt.emoji === moodEmoji)?.label || 'Unknown';
    
    if (!window.confirm(`Are you sure you want to delete this ${moodLabel} mood entry?`)) {
      return;
    }

    setDeleteLoading(entryId);
    
    try {
      await axiosInstance.delete(`/mood/${entryId}`);
      setMoodEntries(prev => prev.filter(entry => entry._id !== entryId));
      console.log("Mood entry deleted successfully!");
    } catch (err) {
      console.error("Error deleting mood entry:", err);
      alert("Error deleting mood entry. Please try again.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const fetchMoodEntries = async () => {
    try {
      const res = await axiosInstance.get("/mood");
      setMoodEntries(res.data);
    } catch (err) {
      console.error("Error fetching mood entries:", err);
    }
  };

  useEffect(() => {
    fetchMoodEntries();
  }, []);

  // FIXED: Memoized analytics with string-based date comparison
  const moodAnalytics = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]; // "2025-07-15"
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const oneWeekAgoStr = oneWeekAgo.toISOString().split('T')[0];

    // Today's mood - FIXED string comparison
    const todayEntry = moodEntries.find(entry => {
      const entryDateStr = entry.date || new Date(entry.createdAt).toISOString().split('T')[0];
      return entryDateStr === today;
    });

    // Weekly entries - FIXED string comparison
    const weeklyEntries = moodEntries.filter(entry => {
      const entryDateStr = entry.date || new Date(entry.createdAt).toISOString().split('T')[0];
      return entryDateStr >= oneWeekAgoStr;
    });

    // Streak calculation - FIXED
    let streak = 0;
    const sortedEntries = [...moodEntries].sort((a, b) => {
      const dateA = a.date || new Date(a.createdAt).toISOString().split('T')[0];
      const dateB = b.date || new Date(b.createdAt).toISOString().split('T')[0];
      return new Date(dateB) - new Date(dateA);
    });

    for (let i = 0; i < sortedEntries.length; i++) {
      const entryDateStr = sortedEntries[i].date || 
        new Date(sortedEntries[i].createdAt).toISOString().split('T')[0];
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);
      const expectedDateStr = expectedDate.toISOString().split('T')[0];
      
      if (entryDateStr === expectedDateStr) {
        streak++;
      } else {
        break;
      }
    }

    // Mood distribution
    const moodCounts = { '😊': 0, '😐': 0, '😔': 0, '😰': 0 };
    weeklyEntries.forEach(entry => {
      moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    });

    // Average mood score
    const moodScores = { '😊': 5, '😐': 3, '😔': 2, '😰': 1 };
    const avgMoodScore = weeklyEntries.length > 0 ? 
      weeklyEntries.reduce((sum, entry) => sum + (moodScores[entry.mood] || 3), 0) / weeklyEntries.length : 3;

    return {
      todaysMood: todayEntry?.mood || null,
      weeklyCount: weeklyEntries.length,
      streak,
      moodCounts,
      avgMoodScore: Math.round(avgMoodScore * 10) / 10
    };
  }, [moodEntries]);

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
              Mental Wellness
            </h1>
            <p className="page-subtitle">Track your emotional journey and mental health patterns</p>
          </div>
          <button
            className="btn btn-primary btn-lg add-mood-btn"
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
            {showForm ? 'Cancel' : 'Log Mood'}
          </button>
        </div>
      </motion.div>

      {/* Wellness Summary - Dashboard Style */}
      <div className="dashboard-row mb-4">
        <MetricCard
          icon={<FaHeart />}
          title="Today's Mood"
          value={
            <div className="mood-display-metric">
              {moodAnalytics.todaysMood || '❓'}
            </div>
          }
          subtitle={moodAnalytics.todaysMood ? 
            moodOptions.find(opt => opt.emoji === moodAnalytics.todaysMood)?.label : 
            'Not logged yet'
          }
          color="danger"
        />
        
        <MetricCard
          icon={<FaCalendarAlt />}
          title="Weekly Entries"
          value={moodAnalytics.weeklyCount}
          subtitle="Mood logs this week"
          color="success"
        />
        
        <MetricCard
          icon={<FaBrain />}
          title="Tracking Streak"
          value={moodAnalytics.streak}
          subtitle="Consecutive days"
          color="primary"
        />
        
        <MetricCard
          icon={<FaChartLine />}
          title="Wellness Score"
          value={moodAnalytics.avgMoodScore}
          subtitle="Weekly average (1-5)"
          color="info"
        />
      </div>

      {/* Mood Distribution Card */}
      <div className="dashboard-row-full mb-4">
        <motion.div
          className="card-dashboard"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="metric-header">
            <FaChartLine className="text-primary" />
            <span className="ms-2">Weekly Mood Distribution</span>
          </div>
          
          <div className="metric-value-container">
            <div className="mood-distribution-container">
              {moodOptions.map(option => (
                <div key={option.emoji} className="mood-distribution-item">
                  <div className="mood-dist-header">
                    <span className="mood-dist-emoji">{option.emoji}</span>
                    <span className="mood-dist-label">{option.label}</span>
                    <span className="mood-dist-count">{moodAnalytics.moodCounts[option.emoji] || 0}</span>
                  </div>
                  <div className="mood-dist-bar">
                    <div 
                      className="mood-dist-progress"
                      style={{ 
                        width: `${moodAnalytics.weeklyCount > 0 ? 
                          ((moodAnalytics.moodCounts[option.emoji] || 0) / moodAnalytics.weeklyCount) * 100 : 0}%`,
                        backgroundColor: option.color
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Enhanced Mood Logging Form */}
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
                <span className="ms-2">How are you feeling today?</span>
              </div>
              
              <form onSubmit={handleSubmit} className="mood-form">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label">Entry Date</label>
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

                  <div className="col-12">
                    <label className="form-label">Select Your Mood</label>
                    <div className="mood-selector">
                      {moodOptions.map((option) => (
                        <motion.button
                          key={option.emoji}
                          type="button"
                          className={`mood-option ${selectedMood === option.emoji ? 'selected' : ''}`}
                          onClick={() => handleMoodSelect(option.emoji)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          style={{
                            background: selectedMood === option.emoji ? 
                              `linear-gradient(135deg, ${option.color}, ${option.color}80)` : 
                              'transparent'
                          }}
                        >
                          <div className="mood-option-emoji">{option.emoji}</div>
                          <div className="mood-option-label">{option.label}</div>
                          <div className="mood-option-desc">{option.description}</div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="col-12">
                    <label className="form-label">Reflection Notes</label>
                    <textarea 
                      className="form-control" 
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      rows="4" 
                      placeholder="What's on your mind? How was your day? Any thoughts, feelings, or experiences you'd like to capture..."
                    />
                  </div>
                  
                  <div className="col-12">
                    <button 
                      type="submit" 
                      className="btn btn-primary w-100"
                      disabled={loading || !form.mood}
                      style={{
                        background: 'linear-gradient(135deg, var(--primary), #60a389)',
                        border: 'none',
                        borderRadius: '25px',
                        padding: '0.75rem 2rem',
                        fontWeight: '600',
                        boxShadow: '0 4px 15px rgba(50, 83, 65, 0.3)'
                      }}
                    >
                      {loading ? "Saving Entry..." : "Save Mood Entry"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Mood History */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        <div className="section-header mb-4">
          <h3 className="section-title">
            Mood History
          </h3>
        </div>
        
        {moodEntries.length === 0 ? (
          <div className="card-dashboard text-center empty-state">
            <FaLeaf className="empty-icon mb-3" />
            <h5>No mood entries yet</h5>
            <p className="text-muted mb-4">Start your emotional wellness journey!</p>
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
              Log Your First Mood
            </button>
          </div>
        ) : (
          <div className="mood-history-grid">
            <AnimatePresence>
              {moodEntries.map((entry) => (
                <MoodEntryCard
                  key={entry._id}
                  entry={entry}
                  onDelete={handleDelete}
                  deleteLoading={deleteLoading}
                  moodOptions={moodOptions}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default MentalHealth;
