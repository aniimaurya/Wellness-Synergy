import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FaWalking,
  FaDumbbell,
  FaAppleAlt,
  FaLeaf,
  FaSync,
  FaPlug,
  FaChartLine,
  FaChartBar,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaSpinner,
  FaUnlink,
  FaRuler,
  FaClock,
  FaFire,
  FaArrowUp,
  FaArrowDown,
  FaMinus,
  FaSmile,
  FaUtensils,
  FaRedo,
} from "react-icons/fa";

import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { useAuth } from "../contexts/AuthContext";
import axiosInstance from "../api/axiosInstance";
import { useQuery, useQueryClient } from "@tanstack/react-query";

ChartJS.register(
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Enhanced Metric Card Component
const MetricCard = ({
  icon,
  title,
  value,
  subtitle,
  color = "primary",
  loading = false,
  error = false,
  onRetry,
  dataSource,
  lastUpdate,
  trend,
  goal,
  children,
  syncFailureCount,
  autoSyncTriggered,
}) => {
  const getTimeSince = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    return `${Math.floor(minutes / 60)}h ago`;
  };

  const getTrendIcon = (trend) => {
    if (trend > 0) return <FaArrowUp className="text-success" />;
    if (trend < 0) return <FaArrowDown className="text-danger" />;
    return <FaMinus className="text-muted" />;
  };

  const getGoalProgress = (value, goal) => {
    if (!goal) return 0;
    return Math.min((value / goal) * 100, 100);
  };

  const getSyncStatusColor = () => {
    if (syncFailureCount > 0) return 'text-danger';
    if (autoSyncTriggered) return 'text-warning';
    return 'text-success';
  };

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

  if (error) {
    return (
      <motion.div
        className="card-dashboard metric-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="metric-header">
          {icon}
          <span className="ms-2">{title}</span>
        </div>
        <div className="metric-value-container">
          <p className="text-muted mb-2">Unable to load data</p>
          {onRetry && (
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={onRetry}
            >
              <FaRedo className="me-1" />
              Retry
            </button>
          )}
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
        {trend !== undefined && (
          <div className="ms-auto">
            {getTrendIcon(trend)}
            <small className="ms-1">{Math.abs(trend)}%</small>
          </div>
        )}
      </div>

      <div className="metric-value-container">
        <div className={`metric-value text-${color}`}>{value}</div>
        {goal && (
          <div className="progress mt-2" style={{ height: '4px' }}>
            <div
              className={`progress-bar bg-${color}`}
              style={{ width: `${getGoalProgress(value, goal)}%` }}
            ></div>
          </div>
        )}
        {children}
      </div>

      {subtitle && <div className="metric-subtitle">{subtitle}</div>}
      
      {(dataSource || lastUpdate) && (
        <div className="metric-footer mt-2">
          {dataSource && (
            <small className={`d-block ${getSyncStatusColor()}`}>
              <FaSync className="me-1" size={10} />
              {dataSource}
              {syncFailureCount > 0 && (
                <span className="text-danger ms-1">
                  ({syncFailureCount} failures)
                </span>
              )}
              {autoSyncTriggered && (
                <span className="text-warning ms-1">
                  (syncing...)
                </span>
              )}
            </small>
          )}
          {lastUpdate && (
            <small className="text-muted d-block">
              Last updated: {getTimeSince(lastUpdate)}
            </small>
          )}
        </div>
      )}
    </motion.div>
  );
};

// Enhanced Chart Components
const EnhancedLineChart = ({ data, options, title, onToggleView, currentView }) => {
  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3 className="chart-title">
          <FaChartLine />
          {title}
        </h3>
        {onToggleView && (
          <div className="chart-controls">
            <button
              className={`btn btn-sm ${currentView === 'week' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => onToggleView('week')}
            >
              Week
            </button>
            <button
              className={`btn btn-sm ms-2 ${currentView === 'month' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => onToggleView('month')}
            >
              Month
            </button>
          </div>
        )}
      </div>
      <div className="chart-container">
        <Line data={data} options={options} />
      </div>
    </div>
  );
};

const EnhancedBarChart = ({ data, options, title, subtitle }) => {
  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3 className="chart-title">
          <FaChartBar />
          {title}
        </h3>
        {subtitle && <p className="chart-subtitle">{subtitle}</p>}
      </div>
      <div className="chart-container">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
};

// Google Fit Connection Component
const GoogleFitConnection = ({ 
  isConnected, 
  onConnect, 
  onDisconnect, 
  connecting, 
  disconnecting, 
  syncFailureCount,
  onForceSync,
  syncLoading 
}) => {
  if (isConnected) {
    return (
      <div className="d-flex align-items-center justify-content-center mb-3">
        <div className={`alert d-flex align-items-center justify-content-between mb-0 w-100 ${
          syncFailureCount > 0 ? 'alert-warning' : 'alert-success'
        }`} role="alert">
          <div>
            <FaCheckCircle className="me-2" />
            <strong>
              Google Fit Connected
              {syncFailureCount > 0 && (
                <span className="text-danger ms-2">
                  ({syncFailureCount} sync failures)
                </span>
              )}
            </strong>
          </div>
          <div>
            <button
              className="btn btn-outline-primary btn-sm me-2"
              onClick={onForceSync}
              disabled={syncLoading}
            >
              {syncLoading ? (
                <>
                  <FaSpinner className="me-1 fa-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <FaSync className="me-1" />
                  Force Sync
                </>
              )}
            </button>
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
      </div>
    );
  }

  return (
    <div className="text-center mb-4">
      <div className="alert alert-warning d-flex align-items-center justify-content-center mb-3" role="alert">
        <FaExclamationTriangle className="me-2" />
        <span>Connect Google Fit to get real-time health data</span>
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

function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [greeting, setGreeting] = useState("Hello");
  const [bgImage, setBgImage] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [chartView, setChartView] = useState('week');
  const [dashboardData, setDashboardData] = useState({
    fitness: [],
    nutrition: [],
    mood: [],
    loading: true,
  });

  // Enhanced health status query with shorter refetch interval
  const { data: healthStatus, isLoading: statusLoading } = useQuery({
    queryKey: ["healthStatus"],
    queryFn: async () => {
      const response = await axiosInstance.get("/health/status");
      return response.data;
    },
    refetchInterval: 15000, // 15 seconds
    retry: 3,
    onError: (error) => {
      console.error("Health status fetch failed:", error);
    }
  });

  // Enhanced realtime data query with force refresh capability
  const { data: realtimeHealthData, isLoading: realtimeLoading, refetch: refetchRealtime } = useQuery({
    queryKey: ["realtimeHealthData"],
    queryFn: async () => {
      const response = await axiosInstance.get("/health/realtime", {
        params: {
          timezone: 'Asia/Kolkata',
          forceRefresh: syncLoading ? 'true' : 'false'
        }
      });
      return response.data;
    },
    refetchInterval: 10000, // 10 seconds
    enabled: healthStatus?.googleFit?.connected,
    retry: 2,
    onSuccess: (data) => {
      if (data.autoSyncTriggered) {
        console.log('Auto-sync was triggered in background');
      }
    }
  });

  // Keep existing useEffect functions...
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting(`Good Morning, ${user?.name || "there"}`);
      setBgImage(
        "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=1500&q=80"
      );
    } else if (hour >= 12 && hour < 20) {
      setGreeting(`Good Afternoon, ${user?.name || "there"}`);
      setBgImage(
        "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=80"
      );
    } else {
      setGreeting(`Good Evening, ${user?.name || "there"}`);
      setBgImage(
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1500&q=80"
      );
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const [fitnessRes, nutritionRes, moodRes] = await Promise.all([
        axiosInstance.get("/fitness"),
        axiosInstance.get("/nutrition"),
        axiosInstance.get("/mood"),
      ]);

      setDashboardData({
        fitness: fitnessRes.data,
        nutrition: nutritionRes.data,
        mood: moodRes.data,
        loading: false,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setDashboardData((prev) => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Enhanced function to get Google Fit data for charts
  const getRealTimeGoogleFitData = () => {
    if (!realtimeHealthData?.historicalData) {
      // Fallback to empty data if no historical data
      const last7Days = [];
      const stepsData = [];
      const caloriesData = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push(date.toLocaleDateString("en-US", { weekday: "short" }));
        stepsData.push(0);
        caloriesData.push(0);
      }

      return { labels: last7Days, stepsData, caloriesData };
    }

    const { steps: historicalSteps, calories: historicalCalories } = realtimeHealthData.historicalData;
    
    const labels = historicalSteps.map(item => item.dayLabel);
    const stepsData = historicalSteps.map(item => item.value);
    const caloriesData = historicalCalories.map(item => item.value);

    return { labels, stepsData, caloriesData };
  };

  // Keep existing helper functions...
  const getTodaysMetrics = () => {
    const today = new Date().toDateString();

    const todaysFitness = dashboardData.fitness.filter(
      (activity) => new Date(activity.createdAt).toDateString() === today
    );

    const todaysNutrition = dashboardData.nutrition.filter(
      (entry) => new Date(entry.createdAt).toDateString() === today
    );

    const todaysMood = dashboardData.mood.find(
      (entry) => new Date(entry.createdAt).toDateString() === today
    );

    const manualCalories = todaysFitness.reduce(
      (sum, activity) => sum + activity.calories,
      0
    );
    const googleFitCalories = realtimeHealthData?.calories || 0;
    const totalCalories = manualCalories + googleFitCalories;

    return {
      totalCaloriesBurned: totalCalories,
      manualCalories,
      googleFitCalories,
      totalCaloriesConsumed: todaysNutrition.reduce(
        (sum, entry) => sum + entry.calories,
        0
      ),
      workoutDuration: todaysFitness.reduce(
        (sum, activity) => sum + activity.duration,
        0
      ),
      currentMood: todaysMood ? todaysMood.mood : "😊",
      moodLabel: todaysMood
        ? getMoodLabel(todaysMood.mood)
        : "Not logged today",
    };
  };

  const getMoodLabel = (emoji) => {
    const moodMap = {
      "😊": "Feeling Great",
      "😐": "Feeling Okay",
      "😔": "Feeling Down",
      "😰": "Feeling Anxious",
    };
    return moodMap[emoji] || "Unknown";
  };

  const getRealTimeHealthMetrics = () => {
    const steps = realtimeHealthData?.steps || 0;
    const calories = realtimeHealthData?.calories || 0;
    const distance = (steps * 0.0008).toFixed(1);
    const activeMinutes = Math.floor(calories / 5);

    return {
      labels: ['Steps', 'Calories', 'Distance (km)', 'Active Minutes'],
      datasets: [{
        label: 'Today\'s Real-time Metrics',
        data: [steps, calories, distance * 1000, activeMinutes],
        backgroundColor: [
          'rgba(50, 83, 65, 0.8)',
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)'
        ],
        borderColor: [
          'rgba(50, 83, 65, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)'
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }]
    };
  };

  // Keep existing manual log functions...
  const getManualLogMetrics = () => {
    const today = new Date().toDateString();
    const last7Days = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      last7Days.push(date.toDateString());
    }

    const weeklyFitnessCalories = last7Days.reduce((total, dateString) => {
      const dayActivities = dashboardData.fitness.filter(
        (activity) => new Date(activity.createdAt).toDateString() === dateString
      );
      return total + dayActivities.reduce((sum, activity) => sum + activity.calories, 0);
    }, 0);

    const weeklyNutritionCalories = last7Days.reduce((total, dateString) => {
      const dayNutrition = dashboardData.nutrition.filter(
        (entry) => new Date(entry.createdAt).toDateString() === dateString
      );
      return total + dayNutrition.reduce((sum, entry) => sum + entry.calories, 0);
    }, 0);

    const weeklyMoodEntries = last7Days.reduce((total, dateString) => {
      const dayMood = dashboardData.mood.filter(
        (entry) => new Date(entry.createdAt).toDateString() === dateString
      );
      return total + dayMood.length;
    }, 0);

    const todaysMood = dashboardData.mood.find(
      (entry) => new Date(entry.createdAt).toDateString() === today
    );

    return {
      fitness: {
        today: dashboardData.fitness
          .filter((activity) => new Date(activity.createdAt).toDateString() === today)
          .reduce((sum, activity) => sum + activity.calories, 0),
        week: weeklyFitnessCalories,
      },
      nutrition: {
        today: dashboardData.nutrition
          .filter((entry) => new Date(entry.createdAt).toDateString() === today)
          .reduce((sum, entry) => sum + entry.calories, 0),
        week: weeklyNutritionCalories,
      },
      mood: {
        today: dashboardData.mood
          .filter((entry) => new Date(entry.createdAt).toDateString() === today).length,
        week: weeklyMoodEntries,
        todaysMoodEmoji: todaysMood ? todaysMood.mood : "😊",
      },
    };
  };

  const getManualLogData = () => {
    const last7Days = [];
    const fitnessData = [];
    const nutritionData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toDateString();

      const dayFitness = dashboardData.fitness.filter(
        (activity) => new Date(activity.createdAt).toDateString() === dateString
      );
      const dayNutrition = dashboardData.nutrition.filter(
        (entry) => new Date(entry.createdAt).toDateString() === dateString
      );

      last7Days.push(date.toLocaleDateString("en-US", { weekday: "short" }));
      fitnessData.push(dayFitness.reduce((sum, activity) => sum + activity.calories, 0));
      nutritionData.push(dayNutrition.reduce((sum, entry) => sum + entry.calories, 0));
    }

    return { labels: last7Days, fitnessData, nutritionData };
  };

  // Enhanced connection handlers with better error handling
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
            // Invalidate queries to refresh data
            queryClient.invalidateQueries(['healthStatus']);
            queryClient.invalidateQueries(['realtimeHealthData']);
            setSyncMessage("Google Fit connected successfully!");
            
            // Clear message after 3 seconds
            setTimeout(() => setSyncMessage(""), 3000);
          }
        }, 1000);
      }
    } catch (error) {
      console.error("Failed to get auth URL:", error);
      setConnecting(false);
      setSyncMessage("Failed to connect to Google Fit. Please try again.");
      setTimeout(() => setSyncMessage(""), 5000);
    }
  };

  const disconnectGoogleFit = async () => {
    if (!window.confirm("Are you sure you want to disconnect Google Fit? This will stop real-time data synchronization.")) {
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
        setTimeout(() => setSyncMessage(""), 3000);
      }
    } catch (error) {
      console.error("Failed to disconnect Google Fit:", error);
      setSyncMessage("Failed to disconnect Google Fit. Please try again.");
      setTimeout(() => setSyncMessage(""), 5000);
    } finally {
      setDisconnecting(false);
    }
  };

  // Enhanced sync function with cache busting
  const syncFitnessData = async (forceRefresh = false) => {
    setSyncLoading(true);
    setSyncMessage("");
    
    try {
      const response = await axiosInstance.post("/health/google-fit/sync", {
        timezone: 'Asia/Kolkata',
        cacheBust: forceRefresh
      });
      
      if (response.data.success) {
        const { steps, calories, activities } = response.data.data;
        setSyncMessage(`Synced ${steps} steps, ${calories} calories, and ${activities} activities`);
        
        // Force refresh of all health data
        queryClient.invalidateQueries(['realtimeHealthData']);
        queryClient.invalidateQueries(['healthStatus']);
        
        // Refetch immediately to get fresh data
        await refetchRealtime();
        
        setTimeout(() => setSyncMessage(""), 5000);
      }
    } catch (error) {
      console.error("Sync failed:", error);
      if (error.response?.status === 401) {
        setSyncMessage("Authentication failed. Please reconnect Google Fit.");
      } else {
        setSyncMessage("Sync failed. Please try again.");
      }
      setTimeout(() => setSyncMessage(""), 5000);
    } finally {
      setSyncLoading(false);
    }
  };

  const forceSync = () => {
    syncFitnessData(true);
  };

  if (dashboardData.loading || statusLoading) {
    return (
      <div className="dashboard-container">
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ minHeight: "60vh" }}
        >
          <div className="text-center">
            <div className="loading-spinner"></div>
            <p className="mt-3 text-muted">
              Loading your wellness dashboard...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const todaysMetrics = getTodaysMetrics();
  const realTimeGoogleFitData = getRealTimeGoogleFitData();
  const realTimeHealthMetrics = getRealTimeHealthMetrics();
  const manualLogData = getManualLogData();
  const manualLogMetrics = getManualLogMetrics();

  // Chart configurations with proper scaling
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: "600",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#325341",
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
          drawBorder: false,
        },
        ticks: {
          font: {
            size: 11,
            weight: "500",
          },
        },
      },
      y: {
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
          drawBorder: false,
        },
        ticks: {
          font: {
            size: 11,
            weight: "500",
          },
        },
      },
    },
  };

  // Real-time Google Fit line chart data with proper scales
  const realTimeLineData = {
    labels: realTimeGoogleFitData.labels,
    datasets: [
      {
        label: "Steps",
        data: realTimeGoogleFitData.stepsData,
        borderColor: "#325341",
        backgroundColor: "rgba(50, 83, 65, 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#325341",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
        yAxisID: "y",
      },
      {
        label: "Calories",
        data: realTimeGoogleFitData.caloriesData,
        borderColor: "#60a389",
        backgroundColor: "rgba(96, 163, 137, 0.1)",
        fill: false,
        tension: 0.4,
        pointBackgroundColor: "#60a389",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
        yAxisID: "y1",
      },
    ],
  };

  // Enhanced chart options with custom step scaling
  const realTimeLineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: "600",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#325341",
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
          drawBorder: false,
        },
        ticks: {
          font: {
            size: 11,
            weight: "500",
          },
        },
      },
      y: {
        type: "linear",
        display: true,
        position: "left",
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
          drawBorder: false,
        },
        ticks: {
          stepSize: 500, // Steps scale: 0, 500, 1000, 1500, etc.
          font: {
            size: 11,
            weight: "500",
          },
        },
        title: {
          display: true,
          text: "Steps",
          font: {
            size: 12,
            weight: "600",
          },
        },
      },
      y1: {
        type: "linear",
        display: true,
        position: "right",
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          // Keep calories scale as default (no custom stepSize)
          font: {
            size: 11,
            weight: "500",
          },
        },
        title: {
          display: true,
          text: "Calories",
          font: {
            size: 12,
            weight: "600",
          },
        },
      },
    },
  };

  // Manual logs line chart data (calories burned vs consumed)
  const manualLogLineData = {
    labels: manualLogData.labels,
    datasets: [
      {
        label: "Calories Burned",
        data: manualLogData.fitnessData,
        borderColor: "#dc3545",
        backgroundColor: "rgba(220, 53, 69, 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#dc3545",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
      },
      {
        label: "Calories Consumed",
        data: manualLogData.nutritionData,
        borderColor: "#28a745",
        backgroundColor: "rgba(40, 167, 69, 0.1)",
        fill: false,
        tension: 0.4,
        pointBackgroundColor: "#28a745",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
      },
    ],
  };

  // Manual logs bar chart data (only fitness and nutrition)
  const manualLogBarData = {
    labels: manualLogData.labels,
    datasets: [
      {
        label: "Calories Burned",
        data: manualLogData.fitnessData,
        backgroundColor: "rgba(220, 53, 69, 0.8)",
        borderColor: "rgba(220, 53, 69, 1)",
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
      {
        label: "Calories Consumed",
        data: manualLogData.nutritionData,
        backgroundColor: "rgba(40, 167, 69, 0.8)",
        borderColor: "rgba(40, 167, 69, 1)",
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const isConnected = healthStatus?.googleFit?.connected;
  const dailySteps = realtimeHealthData?.steps || 0;
  const dailyCalories = realtimeHealthData?.calories || 0;
  const lastSync = realtimeHealthData?.lastSync;
  const isDataFresh = realtimeHealthData?.isDataFresh;
  const syncFailureCount = realtimeHealthData?.syncFailureCount || 0;
  const autoSyncTriggered = realtimeHealthData?.autoSyncTriggered;

  const distance = (dailySteps * 0.0008).toFixed(1);
  const activeMinutes = Math.floor(dailyCalories / 5);
  const stepGoal = 10000;
  const calorieGoal = 500;

  return (
    <div className="dashboard-container">
      {/* Hero Banner */}
      <motion.div
        className="dashboard-hero position-relative text-white d-flex flex-column justify-content-center align-items-start mb-5 p-4"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "280px",
          borderRadius: "20px",
          overflow: "hidden",
        }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            background:
              "linear-gradient(135deg, rgba(0,0,0,0.6), rgba(0,0,0,0.3))",
            zIndex: 1,
          }}
        ></div>
        <div className="position-relative" style={{ zIndex: 2 }}>
          <h1 className="mb-3 fw-bold display-4">{greeting}</h1>
          <p className="lead fs-5">
            Here's your comprehensive wellness overview for today.
          </p>
        </div>
      </motion.div>

      {/* Google Fit Connection */}
      <GoogleFitConnection 
        isConnected={isConnected}
        onConnect={connectGoogleFit}
        onDisconnect={disconnectGoogleFit}
        connecting={connecting}
        disconnecting={disconnecting}
        syncFailureCount={syncFailureCount}
        onForceSync={forceSync}
        syncLoading={syncLoading}
      />

      {/* Sync Message */}
      {syncMessage && (
        <div className="text-center mb-4">
          <div className={`alert ${syncMessage.includes('failed') || syncMessage.includes('Failed') ? 'alert-danger' : 'alert-success'} d-inline-block`}>
            {syncMessage}
          </div>
        </div>
      )}

      {/* Real-time Health Metrics */}
      <div className="dashboard-row mb-4">
        <MetricCard
          icon={<FaWalking />}
          title="Today's Steps"
          value={isConnected ? dailySteps.toLocaleString() : "--"}
          color="primary"
          dataSource={isConnected ? "Google Fit" : "Not connected"}
          lastUpdate={lastSync}
          goal={stepGoal}
          trend={isConnected ? 5 : undefined}
          loading={realtimeLoading}
          syncFailureCount={syncFailureCount}
          autoSyncTriggered={autoSyncTriggered}
        >
          {isConnected && (
            <div className="d-flex justify-content-between align-items-center w-100 mt-3">
              <div className="d-flex align-items-center">
                <div className={`sync-indicator ${isDataFresh ? 'fresh' : 'stale'}`}>
                  <div className={`indicator-dot ${isDataFresh ? 'bg-success' : 'bg-warning'}`}></div>
                  <small className="text-muted ms-1">
                    {isDataFresh ? 'Fresh' : 'Stale'}
                  </small>
                </div>
              </div>
              <button
                className="btn btn-outline-primary btn-sm"
                onClick={forceSync}
                disabled={syncLoading}
              >
                {syncLoading ? <FaSpinner className="fa-spin" /> : <FaSync />}
              </button>
            </div>
          )}
        </MetricCard>

        <MetricCard
          icon={<FaFire />}
          title="Calories Burned"
          value={isConnected ? dailyCalories : todaysMetrics.totalCaloriesBurned}
          color="danger"
          dataSource={isConnected ? "Google Fit" : "Manual"}
          lastUpdate={lastSync}
          goal={calorieGoal}
          trend={isConnected ? 3 : undefined}
          loading={realtimeLoading}
          syncFailureCount={syncFailureCount}
          autoSyncTriggered={autoSyncTriggered}
        />

        <MetricCard
          icon={<FaRuler />}
          title="Distance"
          value={isConnected ? `${distance} km` : "--"}
          color="success"
          dataSource={isConnected ? "Google Fit" : "Not connected"}
          lastUpdate={lastSync}
          subtitle={isConnected ? "Estimated from steps" : "Connect Google Fit"}
          loading={realtimeLoading}
          syncFailureCount={syncFailureCount}
          autoSyncTriggered={autoSyncTriggered}
        />

        <MetricCard
          icon={<FaClock />}
          title="Active Minutes"
          value={isConnected ? activeMinutes : "--"}
          color="warning"
          dataSource={isConnected ? "Google Fit" : "Not connected"}
          lastUpdate={lastSync}
          subtitle={isConnected ? "Estimated from calories" : "Connect Google Fit"}
          loading={realtimeLoading}
          syncFailureCount={syncFailureCount}
          autoSyncTriggered={autoSyncTriggered}
        />
      </div>

      {/* Health Sync Status */}
      <div className="dashboard-row-full mb-4">
        <motion.div
          className="card-dashboard"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="metric-header">
            <FaSync className="text-primary" />
            <span className="ms-2">Health Sync Status</span>
          </div>

          <div className="metric-value-container">
            <div className="sync-status-container">
              <div className="sync-status-item">
                <div
                  className={`status-badge ${
                    healthStatus?.googleFit?.connected
                      ? syncFailureCount > 0 ? "status-warning" : "status-connected"
                      : "status-disconnected"
                  }`}
                >
                  {healthStatus?.googleFit?.connected ? (
                    <FaCheckCircle className="me-2" />
                  ) : (
                    <FaTimesCircle className="me-2" />
                  )}
                  Google Fit
                </div>
                <small className="status-text">
                  {healthStatus?.googleFit?.connected
                    ? syncFailureCount > 0 
                      ? `Connected with ${syncFailureCount} sync failures`
                      : `Connected & Active (${dailySteps} steps today)`
                    : "Not Connected"}
                </small>
              </div>

              <div className="sync-status-item">
                <div className="status-badge status-disconnected">
                  <FaTimesCircle className="me-2" />
                  Apple Health
                </div>
                <small className="status-text">Coming Soon</small>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        {/* Real-time Google Fit Progress Chart */}
        <EnhancedLineChart
          data={realTimeLineData}
          options={realTimeLineOptions}
          title="Real-time Google Fit Progress"
          onToggleView={setChartView}
          currentView={chartView}
        />

        {/* Real-time Health Metrics Bar Chart */}
        <EnhancedBarChart
          data={realTimeHealthMetrics}
          options={chartOptions}
          title="Today's Real-time Health Metrics"
          subtitle="Live data from Google Fit"
        />

        {/* Manual Logs Section */}
        <div className="mb-4">
          <h2 className="text-center mb-4">
            Manual Activity Logs
          </h2>
          <p className="text-center text-muted mb-4">
            Your manually recorded wellness activities and progress
          </p>
          
          {/* Three Cards in one row */}
          <div className="dashboard-row mb-4">
            <MetricCard
              icon={<FaDumbbell />}
              title="Calories Burned"
              value={manualLogMetrics.fitness.today}
              color="danger"
              dataSource="Manual logging"
              subtitle={`${manualLogMetrics.fitness.week} burned this week`}
            />

            <MetricCard
              icon={<FaAppleAlt />}
              title="Calories Consumed"
              value={manualLogMetrics.nutrition.today}
              color="success"
              dataSource="Manual logging"
              subtitle={`${manualLogMetrics.nutrition.week} consumed this week`}
            />

            <MetricCard
              icon={<FaSmile />}
              title="Today's Mood"
              value={
                <div className="metric-value emoji" style={{ fontSize: '2.5rem' }}>
                  {manualLogMetrics.mood.todaysMoodEmoji}
                </div>
              }
              color="info"
              dataSource="Manual logging"
              subtitle={`${manualLogMetrics.mood.week} entries this week`}
            />
          </div>

          {/* Line Chart for Manual Logs */}
          <EnhancedLineChart
            data={manualLogLineData}
            options={chartOptions}
            title="Manual Logs: Calories Burned vs Consumed"
          />

          {/* Bar Chart for Manual Logs */}
          <EnhancedBarChart
            data={manualLogBarData}
            options={chartOptions}
            title="Weekly Manual Activity Summary"
            subtitle="Calories burned and consumed from your manual logs"
          />
        </div>
      </motion.div>
    </div>
  );
}

export default Dashboard;
