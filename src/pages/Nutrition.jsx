import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaAppleAlt, 
  FaTrash, 
  FaPlus, 
  FaUtensils,
  FaFire,
  FaClock,
  FaChartPie,
  FaCalendarAlt,
  FaCoffee,
  FaHamburger,
  FaCookie
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

// Professional Metric Card Component
const MetricCard = ({ icon, title, value, subtitle, color = "primary", progress }) => (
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
      {progress && (
        <div className="progress-ring-container mt-2">
          <div className="mini-progress">
            <div 
              className={`mini-progress-bar bg-${color}`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
    
    {subtitle && (
      <div className="metric-subtitle">{subtitle}</div>
    )}
  </motion.div>
);

// Enhanced Meal Card Component
const MealCard = ({ entry, onDelete, deleteLoading }) => {
  const getMealIcon = (mealType) => {
    const icons = {
      'Breakfast': <FaCoffee />,
      'Lunch': <FaUtensils />,
      'Dinner': <FaHamburger />,
      'Snack': <FaCookie />
    };
    return icons[mealType] || <FaUtensils />;
  };

  const getMealColor = (mealType) => {
    const colors = {
      'Breakfast': 'warning',
      'Lunch': 'success', 
      'Dinner': 'primary',
      'Snack': 'info'
    };
    return colors[mealType] || 'secondary';
  };

  return (
    <motion.div
      className="card-dashboard meal-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
    >
      <div className="meal-content">
        <div className="meal-header">
          <div className="meal-icon-container">
            <div className={`meal-icon text-${getMealColor(entry.mealType)}`}>
              {getMealIcon(entry.mealType)}
            </div>
          </div>
          
          <div className="meal-info">
            <div className="meal-type-row">
              <span className={`meal-type-badge bg-${getMealColor(entry.mealType)}`}>
                {entry.mealType}
              </span>
              <span className="meal-calories">
                <FaFire className="text-danger me-1" />
                {entry.calories} kcal
              </span>
            </div>
            <h6 className="meal-title">{entry.foodItems}</h6>
            {entry.notes && (
              <p className="meal-notes">{entry.notes}</p>
            )}
          </div>
        </div>

        <div className="meal-actions">
          <div className="meal-date">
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
            onClick={() => onDelete(entry._id, entry.mealType, entry.foodItems)}
            disabled={deleteLoading === entry._id}
            title="Delete meal"
          >
            {deleteLoading === entry._id ? (
              <div className="spinner-border spinner-border-sm" />
            ) : (
              <FaTrash />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

function Nutrition() {
  const [form, setForm] = useState({
    mealType: "Breakfast",
    foodItems: "",
    calories: "",
    notes: "",
    date: new Date().toISOString().split('T')[0]
  });

  const [nutritionEntries, setNutritionEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const DAILY_CALORIE_GOAL = 2000; // This could be made dynamic based on user profile

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // FIXED: Convert calories to number before submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const formData = {
        ...form,
        calories: parseInt(form.calories, 10)
      };
      
      const res = await axiosInstance.post("/nutrition", formData);
      setNutritionEntries(prev => [res.data, ...prev]);
      setForm({ 
        mealType: "Breakfast", 
        foodItems: "", 
        calories: "", 
        notes: "",
        date: new Date().toISOString().split('T')[0]
      });
      setShowForm(false);
      console.log("Meal logged successfully!");
    } catch (err) {
      console.error("Error logging meal:", err);
      alert("Error logging meal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (entryId, mealType, foodItems) => {
    if (!window.confirm(`Are you sure you want to delete this ${mealType} meal: ${foodItems}?`)) {
      return;
    }

    setDeleteLoading(entryId);
    
    try {
      await axiosInstance.delete(`/nutrition/${entryId}`);
      setNutritionEntries(prev => prev.filter(entry => entry._id !== entryId));
      console.log("Meal deleted successfully!");
    } catch (err) {
      console.error("Error deleting meal:", err);
      alert("Error deleting meal. Please try again.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const fetchNutritionEntries = async () => {
    try {
      const res = await axiosInstance.get("/nutrition");
      setNutritionEntries(res.data);
    } catch (err) {
      console.error("Error fetching nutrition entries:", err);
    }
  };

  useEffect(() => {
    fetchNutritionEntries();
  }, []);

  // FIXED: String-based date comparison for today's metrics
  const todaysMetrics = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]; // "2025-07-15"
    
    const todaysMeals = nutritionEntries.filter(entry => {
      const entryDateStr = entry.date || new Date(entry.createdAt).toISOString().split('T')[0];
      return entryDateStr === today;
    });

    const totalCalories = todaysMeals.reduce((total, entry) => total + Number(entry.calories || 0), 0);
    const remaining = Math.max(DAILY_CALORIE_GOAL - totalCalories, 0);
    const progress = Math.min((totalCalories / DAILY_CALORIE_GOAL) * 100, 100);

    // Meal type breakdown
    const mealBreakdown = {
      Breakfast: 0,
      Lunch: 0,
      Dinner: 0,
      Snack: 0
    };

    todaysMeals.forEach(meal => {
      mealBreakdown[meal.mealType] += Number(meal.calories || 0);
    });

    return {
      totalCalories,
      mealsLogged: todaysMeals.length,
      remaining,
      progress,
      mealBreakdown
    };
  }, [nutritionEntries]);

  // FIXED: String-based date comparison for weekly stats
  const weeklyStats = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const oneWeekAgoStr = oneWeekAgo.toISOString().split('T')[0];
    
    const weeklyEntries = nutritionEntries.filter(entry => {
      const entryDateStr = entry.date || new Date(entry.createdAt).toISOString().split('T')[0];
      return entryDateStr >= oneWeekAgoStr;
    });

    const avgCalories = weeklyEntries.length > 0 ? 
      Math.round(weeklyEntries.reduce((sum, entry) => sum + Number(entry.calories || 0), 0) / 7) : 0;

    return {
      totalMeals: weeklyEntries.length,
      avgCalories
    };
  }, [nutritionEntries]);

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
              Nutrition Tracker
            </h1>
            <p className="page-subtitle">Track your meals and monitor your nutrition goals</p>
          </div>
          <button
            className="btn btn-primary btn-lg add-meal-btn"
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
            {showForm ? 'Cancel' : 'Log Meal'}
          </button>
        </div>
      </motion.div>

      {/* Today's Summary - Dashboard Style */}
      <div className="dashboard-row mb-4">
        <MetricCard
          icon={<FaFire />}
          title="Calories Today"
          value={todaysMetrics.totalCalories}
          subtitle={`Goal: ${DAILY_CALORIE_GOAL} kcal`}
          color="danger"
          progress={todaysMetrics.progress}
        />
        
        <MetricCard
          icon={<FaUtensils />}
          title="Meals Logged"
          value={todaysMetrics.mealsLogged}
          subtitle="Today's entries"
          color="primary"
        />
        
        <MetricCard
          icon={<FaChartPie />}
          title="Remaining"
          value={todaysMetrics.remaining}
          subtitle="Calories left"
          color="success"
        />
        
        <MetricCard
          icon={<FaCalendarAlt />}
          title="Weekly Avg"
          value={weeklyStats.avgCalories}
          subtitle="Daily average"
          color="info"
        />
      </div>

      {/* Meal Breakdown Card */}
      <div className="dashboard-row-full mb-4">
        <motion.div
          className="card-dashboard"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="metric-header">
            <FaChartPie className="text-primary" />
            <span className="ms-2">Today's Meal Breakdown</span>
          </div>
          
          <div className="metric-value-container">
            <div className="meal-breakdown-container">
              {Object.entries(todaysMetrics.mealBreakdown).map(([mealType, calories]) => (
                <div key={mealType} className="meal-breakdown-item">
                  <div className="meal-breakdown-header">
                    <span className="meal-type">{mealType}</span>
                    <span className="meal-calories">{calories} kcal</span>
                  </div>
                  <div className="meal-breakdown-bar">
                    <div 
                      className="meal-breakdown-progress"
                      style={{ 
                        width: `${todaysMetrics.totalCalories > 0 ? (calories / todaysMetrics.totalCalories) * 100 : 0}%`,
                        backgroundColor: mealType === 'Breakfast' ? '#ffc107' : 
                                       mealType === 'Lunch' ? '#28a745' :
                                       mealType === 'Dinner' ? '#007bff' : '#17a2b8'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Enhanced Meal Logging Form */}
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
                <span className="ms-2">Log New Meal</span>
              </div>
              
              <form onSubmit={handleSubmit} className="meal-form">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Meal Date</label>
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
                    <label className="form-label">Meal Type</label>
                    <select 
                      className="form-control" 
                      name="mealType" 
                      value={form.mealType} 
                      onChange={handleChange}
                      required
                    >
                      <option value="Breakfast">🌅 Breakfast</option>
                      <option value="Lunch">☀️ Lunch</option>
                      <option value="Dinner">🌙 Dinner</option>
                      <option value="Snack">🍎 Snack</option>
                    </select>
                  </div>
                  
                  <div className="col-md-8">
                    <label className="form-label">Food Items</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      name="foodItems"
                      value={form.foodItems}
                      onChange={handleChange}
                      placeholder="e.g., Oatmeal with banana and honey" 
                      required
                    />
                  </div>
                  
                  <div className="col-md-4">
                    <label className="form-label">Calories</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      name="calories"
                      value={form.calories}
                      onChange={handleChange}
                      placeholder="e.g., 400"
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
                      placeholder="How did it taste? Any special ingredients or preparation notes..."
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
                      {loading ? "Logging Meal..." : "Log Meal"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Nutrition History */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        <div className="section-header mb-4">
          <h3 className="section-title">
            Nutrition History
          </h3>
        </div>
        
        {nutritionEntries.length === 0 ? (
          <div className="card-dashboard text-center empty-state">
            <FaAppleAlt className="empty-icon mb-3" />
            <h5>No meals logged yet</h5>
            <p className="text-muted mb-4">Start tracking your nutrition journey!</p>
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
              Log Your First Meal
            </button>
          </div>
        ) : (
          <div className="nutrition-history-grid">
            <AnimatePresence>
              {nutritionEntries.map((entry) => (
                <MealCard
                  key={entry._id}
                  entry={entry}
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

export default Nutrition;
