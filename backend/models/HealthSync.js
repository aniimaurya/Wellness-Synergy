import mongoose from 'mongoose';

const healthSyncSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  platform: {
    type: String,
    enum: ['google-fit', 'apple-health', 'manual'],
    required: true
  },
  
  // Authentication tokens
  accessToken: String,
  refreshToken: String,
  
  // Sync configuration
  syncEnabled: {
    type: Boolean,
    default: true
  },
  permissions: [String],
  
  // Current day data
  dailySteps: {
    type: Number,
    default: 0
  },
  dailyCalories: {
    type: Number,
    default: 0
  },
  
  // Timestamp tracking
  lastSyncTime: {
    type: Date,
    default: Date.now
  },
  lastStepUpdate: {
    type: Date,
    default: Date.now
  },
  lastCalorieUpdate: {
    type: Date,
    default: Date.now
  },
  
  // Historical data storage (JSON strings)
  historicalSteps: {
    type: String,
    default: null
  },
  historicalCalories: {
    type: String,
    default: null
  },
  
  // Timezone and date range tracking
  timezone: {
    type: String,
    default: 'Asia/Kolkata'
  },
  lastSyncLocalTime: {
    type: Date,
    default: Date.now
  },
  dayStartUTC: {
    type: Date,
    default: null
  },
  dayEndUTC: {
    type: Date,
    default: null
  },
  dayStartLocal: {
    type: Date,
    default: null
  },
  dayEndLocal: {
    type: Date,
    default: null
  },
  
  // Data source management
  availableDataSources: [{
    dataStreamId: String,
    dataTypeName: String,
    deviceModel: String,
    applicationName: String,
    lastDiscovered: {
      type: Date,
      default: Date.now
    },
    priority: {
      type: Number,
      default: 0
    }
  }],
  preferredStepSource: String,
  preferredCalorieSource: String,
  
  // Additional health metrics
  weeklySteps: {
    type: Number,
    default: 0
  },
  weeklyCalories: {
    type: Number,
    default: 0
  },
  
  // Sync reliability tracking
  syncFailureCount: {
    type: Number,
    default: 0
  },
  lastSyncError: {
    type: String,
    default: null
  },
  
  // Data quality indicators
  dataQuality: {
    stepsReliability: {
      type: Number,
      min: 0,
      max: 1,
      default: 1
    },
    caloriesReliability: {
      type: Number,
      min: 0,
      max: 1,
      default: 1
    }
  },
  
  // User preferences
  preferences: {
    autoSyncInterval: {
      type: Number,
      default: 15 // minutes
    },
    enableNotifications: {
      type: Boolean,
      default: true
    },
    dataRetentionDays: {
      type: Number,
      default: 30
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
healthSyncSchema.index({ userId: 1, platform: 1 }, { unique: true });
healthSyncSchema.index({ lastSyncTime: 1 });
healthSyncSchema.index({ syncEnabled: 1 });

// Method to update historical data
healthSyncSchema.methods.updateHistoricalData = function(stepsData, caloriesData) {
  this.historicalSteps = JSON.stringify(stepsData);
  this.historicalCalories = JSON.stringify(caloriesData);
  return this.save();
};

// Method to get parsed historical data
healthSyncSchema.methods.getHistoricalData = function() {
  try {
    return {
      steps: this.historicalSteps ? JSON.parse(this.historicalSteps) : [],
      calories: this.historicalCalories ? JSON.parse(this.historicalCalories) : []
    };
  } catch (error) {
    return { steps: [], calories: [] };
  }
};

// Method to check if sync is due
healthSyncSchema.methods.isSyncDue = function() {
  if (!this.lastSyncTime) return true;
  
  const now = new Date();
  const syncInterval = this.preferences.autoSyncInterval * 60 * 1000; // Convert to milliseconds
  
  return (now - this.lastSyncTime) > syncInterval;
};

// Method to increment failure count
healthSyncSchema.methods.recordSyncFailure = function(error) {
  this.syncFailureCount += 1;
  this.lastSyncError = error;
  return this.save();
};

// Method to reset failure count on success
healthSyncSchema.methods.recordSyncSuccess = function() {
  this.syncFailureCount = 0;
  this.lastSyncError = null;
  this.lastSyncTime = new Date();
  return this.save();
};

export default mongoose.model('HealthSync', healthSyncSchema);
