import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaBrain, 
  FaChartLine, 
  FaLightbulb, 
  FaSpinner, 
  FaTrophy, 
  FaArrowUp,
  FaArrowDown,
  FaMinus,
  FaEye,
  FaHeart,
  FaFire,
  FaBullseye,
  FaCalendarAlt
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

// Enhanced Metric Card with Glow Effect
const InsightMetricCard = ({ icon, title, value, subtitle, color = "primary", trend, delay = 0 }) => (
  <motion.div
    className="insight-metric-card"
    initial={{ opacity: 0, y: 30, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ 
      y: -8, 
      scale: 1.02,
      transition: { duration: 0.2 }
    }}
  >
    <div className="insight-metric-glow"></div>
    <div className="insight-metric-content">
      <div className="insight-metric-header">
        <span className={`insight-metric-icon text-${color}`}>{icon}</span>
        <span className="insight-metric-title">{title}</span>
      </div>
      
      <div className="insight-metric-value-container">
        <div className={`insight-metric-value text-${color}`}>
          {value}
          {trend && (
            <span className="insight-trend-indicator">
              {trend}
            </span>
          )}
        </div>
      </div>
      
      {subtitle && (
        <div className="insight-metric-subtitle">{subtitle}</div>
      )}
    </div>
  </motion.div>
);

// Enhanced Insight Card Component
const InsightCard = ({ insight, index, expandedCard, setExpandedCard }) => {
  const getCorrelationColor = (strength) => {
    switch (strength?.toLowerCase()) {
      case 'strong': return 'success';
      case 'moderate': return 'primary';
      case 'weak': return 'warning';
      default: return 'secondary';
    }
  };

  const getCorrelationWidth = (value) => {
    const numericValue = parseFloat(value?.toString().replace('%', '')) || 0;
    return Math.min(Math.abs(numericValue), 100);
  };

  return (
    <motion.div
      className="insight-card"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.6 }}
      whileHover={{ 
        y: -6, 
        rotateX: 2,
        rotateY: 2,
        transition: { duration: 0.3 }
      }}
    >
      <div className="insight-card-glow"></div>
      <div className="insight-card-content">
        <div className="insight-card-header">
          <div className="insight-icon-container">
            <div className="insight-icon-glow"></div>
            <div className="insight-icon">
              {insight.icon}
            </div>
          </div>
          
          <div className="insight-info">
            <h5 className="insight-title">{insight.title}</h5>
            <p className="insight-message">{insight.message}</p>
            
            {/* Enhanced Correlation Indicator */}
            <div className="correlation-section">
              <div className="correlation-header">
                <span className="correlation-label">Correlation Strength</span>
                <span className={`correlation-badge bg-${getCorrelationColor(insight.strength)}`}>
                  {insight.strength}
                </span>
              </div>
              <div className="correlation-bar-container">
                <motion.div
                  className={`correlation-bar bg-${getCorrelationColor(insight.strength)}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${getCorrelationWidth(insight.value)}%` }}
                  transition={{ duration: 1, delay: index * 0.1 + 0.5 }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="insight-value-section">
          <div className="insight-value">
            {insight.value}
          </div>
          <div className="insight-value-label">correlation</div>
          
          <button
            className="insight-expand-btn"
            onClick={() => setExpandedCard(expandedCard === index ? null : index)}
          >
            <FaEye className="me-1" />
            {expandedCard === index ? 'Less' : 'Details'}
          </button>
        </div>

        {/* Expandable Details */}
        <AnimatePresence>
          {expandedCard === index && (
            <motion.div
              className="insight-details"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="insight-details-content">
                <h6 className="details-title">
                  <FaBrain className="me-2" />
                  Detailed Analysis
                </h6>
                <p className="details-text">
                  Based on {insight.dataPoints || 0} data points over the selected time period.
                  This correlation suggests a {insight.strength?.toLowerCase()} relationship between these wellness factors.
                </p>
                <div className="details-stats">
                  <div className="stat-item">
                    <FaBullseye className="stat-icon" />
                    <span>Confidence: {Math.round(getCorrelationWidth(insight.value))}%</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

function Insights() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState(7);
  const [error, setError] = useState(null);
  const [expandedCard, setExpandedCard] = useState(null);

  const fetchInsights = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axiosInstance.get(`/insights/summary?days=${timePeriod}`);
      setInsights(response.data.data);
    } catch (err) {
      console.error('Error fetching insights:', err);
      setError('Unable to load insights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [timePeriod]);

  const getHealthScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const getHealthScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Attention';
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'improving': return <FaArrowUp className="text-success" />;
      case 'declining': return <FaArrowDown className="text-danger" />;
      default: return <FaMinus className="text-secondary" />;
    }
  };

  const getTrendLabel = (trend) => {
    switch (trend) {
      case 'improving': return 'Improving';
      case 'declining': return 'Declining';
      default: return 'Stable';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      default: return 'info';
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="insights-loading-container">
          <motion.div
            className="insights-loading-content"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="loading-brain">
              <FaBrain className="brain-icon" />
              <div className="brain-pulse"></div>
            </div>
            <h4 className="loading-title">Analyzing Your Wellness Patterns</h4>
            <p className="loading-subtitle">Generating personalized health insights...</p>
            <div className="loading-progress">
              <div className="loading-progress-bar"></div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="insights-error-container">
          <motion.div
            className="insights-error-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <FaBrain className="error-icon" />
            <h4>Unable to Load Insights</h4>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={fetchInsights}>
              <FaSpinner className="me-2" />
              Try Again
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container insights-page">
      {/* Stunning Hero Section */}
      <motion.div
        className="insights-hero"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <div className="insights-hero-overlay"></div>
        <div className="insights-hero-content">
          <motion.h1 
            className="insights-hero-title"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            Insight Center
          </motion.h1>
          <motion.p 
            className="insights-hero-subtitle"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            Personalized analytics powered by your wellness journey
          </motion.p>
        </div>
        <div className="insights-hero-glow"></div>
      </motion.div>

      {/* Enhanced Header */}
      <motion.div
        className="insights-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.7 }}
      >
        <div className="insights-header-content">
          <div className="insights-title-section">
            <h2 className="insights-page-title">Health Analytics</h2>
            <p className="insights-page-subtitle">Deep dive into your wellness patterns</p>
          </div>
          
          <div className="time-period-selector">
            <label className="time-period-label">Analysis Period</label>
            <select
              className="time-period-select"
              value={timePeriod}
              onChange={(e) => setTimePeriod(parseInt(e.target.value))}
            >
              <option value={7}>Last 7 Days</option>
              <option value={14}>Last 2 Weeks</option>
              <option value={30}>Last Month</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Health Score Section */}
      {insights?.healthScore !== undefined && (
        <motion.div
          className="health-score-section"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
        >
          <div className="health-score-card">
            <div className="health-score-glow"></div>
            <div className="health-score-content">
              <div className="health-score-header">
                <FaTrophy className="health-score-icon" />
                <h3>Overall Health Score</h3>
              </div>
              
              <div className="health-score-display">
                <div className="health-score-ring-container">
                  <motion.div 
                    className={`health-score-ring ring-${getHealthScoreColor(insights.healthScore)}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.8, delay: 1.2 }}
                  >
                    <motion.div 
                      className="health-score-value"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6, delay: 1.5 }}
                    >
                      {insights.healthScore}
                    </motion.div>
                  </motion.div>
                </div>
                
                <div className="health-score-info">
                  <h4 className={`health-score-label text-${getHealthScoreColor(insights.healthScore)}`}>
                    {getHealthScoreLabel(insights.healthScore)}
                  </h4>
                  <p className="health-score-description">
                    Your comprehensive wellness score based on fitness, nutrition, mood, and goal achievement.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Trends Section */}
      {insights?.trends && Object.keys(insights.trends).length > 0 && (
        <div className="trends-section">
          <motion.h3 
            className="section-title"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 1.1 }}
          >
            <FaChartLine className="me-2" />
            Wellness Trends
          </motion.h3>
          
          <div className="trends-grid">
            {Object.entries(insights.trends).map(([key, trend], index) => (
              <InsightMetricCard
                key={key}
                icon={getTrendIcon(trend)}
                title={key.charAt(0).toUpperCase() + key.slice(1)}
                value={getTrendLabel(trend)}
                color={trend === 'improving' ? 'success' : trend === 'declining' ? 'danger' : 'secondary'}
                delay={1.3 + index * 0.1}
              />
            ))}
          </div>
        </div>
      )}

      {/* Data Quality Notice */}
      {insights?.dataQuality && !insights.dataQuality.sufficient && (
        <motion.div
          className="data-quality-notice"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.5 }}
        >
          <div className="data-quality-content">
            <FaLightbulb className="data-quality-icon" />
            <div className="data-quality-text">
              <strong>Getting Started:</strong> {insights.dataQuality.recommendation}
              <br />
              <small>Current data points: {insights.dataQuality.dataPoints || 0} | Continue logging to unlock deeper insights</small>
            </div>
          </div>
        </motion.div>
      )}

      {/* Insights Cards Grid */}
      {insights?.insights && insights.insights.length > 0 ? (
        <div className="insights-section">
          <motion.h3 
            className="section-title"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 1.7 }}
          >
            <FaEye className="me-2" />
            Personalized Insights
          </motion.h3>
          
          <div className="insights-grid">
            {insights.insights.map((insight, index) => (
              <InsightCard
                key={index}
                insight={insight}
                index={index}
                expandedCard={expandedCard}
                setExpandedCard={setExpandedCard}
              />
            ))}
          </div>
        </div>
      ) : (
        <motion.div
          className="insights-empty-state"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 1.5 }}
        >
          <div className="empty-state-content">
            <FaBrain className="empty-state-icon" />
            <h4>Start Your Wellness Journey</h4>
            <p>Begin logging your activities to unlock personalized insights about your health patterns.</p>
            
            <div className="empty-state-actions">
              <div className="action-item">
                <div className="action-icon">🏃‍♂️</div>
                <h6>Log Workouts</h6>
                <small>Track your fitness activities</small>
              </div>
              <div className="action-item">
                <div className="action-icon">🍎</div>
                <h6>Track Nutrition</h6>
                <small>Monitor your meals and calories</small>
              </div>
              <div className="action-item">
                <div className="action-icon">😊</div>
                <h6>Monitor Mood</h6>
                <small>Record your emotional wellness</small>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Recommendations Section */}
      {insights?.recommendations && insights.recommendations.length > 0 && (
        <motion.div
          className="recommendations-section"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2 }}
        >
          <h3 className="section-title">
            <FaLightbulb className="me-2" />
            Personalized Recommendations
          </h3>
          
          <div className="recommendations-grid">
            {insights.recommendations.map((rec, index) => (
              <motion.div
                key={index}
                className={`recommendation-card priority-${rec.priority}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.2 + index * 0.1 }}
                whileHover={{ y: -4, scale: 1.02 }}
              >
                <div className="recommendation-priority">
                  <span className={`priority-badge bg-${getPriorityColor(rec.priority)}`}>
                    {rec.priority}
                  </span>
                </div>
                <div className="recommendation-content">
                  <h6 className="recommendation-title">{rec.title}</h6>
                  <p className="recommendation-description">{rec.description}</p>
                  <div className={`recommendation-action text-${getPriorityColor(rec.priority)}`}>
                    💡 {rec.action}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Footer Info */}
      {insights?.period && (
        <motion.div
          className="insights-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
        >
          <FaCalendarAlt className="me-2" />
          Analysis based on {insights.period} of your wellness data
        </motion.div>
      )}
    </div>
  );
}

export default Insights;
