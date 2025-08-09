import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  avatar: { type: String, default: "" },
  bio: { type: String, default: "" },
  gender: { type: String, enum: ["Male", "Female", "Other", ""], default: "" },

  // Email notification preferences
  emailNotifications: {
    enabled: {
      type: Boolean,
      default: true
    },
    goalReminders: {
      type: Boolean,
      default: true
    },
    goalCompletions: {
      type: Boolean,
      default: true
    },
    deadlineAlerts: {
      type: Boolean,
      default: true
    },
    healthMilestones: {
      type: Boolean,
      default: true
    },
    dailySummary: {
      type: Boolean,
      default: false 
    }
  },

  // App settings
  appSettings: {
    darkMode: {
      type: Boolean,
      default: false
    },
    language: {
      type: String,
      default: 'en',
      enum: ['en', 'es', 'fr', 'de']
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    dateFormat: {
      type: String,
      default: 'MM/DD/YYYY',
      enum: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']
    },
    units: {
      type: String,
      default: 'metric',
      enum: ['metric', 'imperial']
    }
  },

  // General notification settings
  notifications: {
    pushNotifications: {
      type: Boolean,
      default: true
    },
    syncAlerts: {
      type: Boolean,
      default: true
    },
    browserNotifications: {
      type: Boolean,
      default: true
    }
  },

  // Privacy settings
  privacy: {
    profileVisibility: {
      type: String,
      default: 'private',
      enum: ['public', 'private', 'friends']
    },
    dataSharing: {
      type: Boolean,
      default: false
    },
    analyticsOptOut: {
      type: Boolean,
      default: false
    },
    googleFitSync: {
      type: Boolean,
      default: false
    }
  },
  
  // Google Fit integration fields
  googleFit: {
    connected: {
      type: Boolean,
      default: false
    },
    accessToken: {
      type: String,
      default: ''
    },
    refreshToken: {
      type: String,
      default: ''
    },
    tokenExpiry: {
      type: Date,
      default: null
    },
    connectedAt: {
      type: Date,
      default: null
    },
    disconnectedAt: {
      type: Date,
      default: null
    },
    lastSync: {
      type: Date,
      default: null
    }
  },

  // Support ticket system
  supportTickets: [{
    ticketId: {
      type: String,
      default: () => Date.now().toString()
    },
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    subject: {
      type: String,
      required: true
    },
    category: {
      type: String,
      enum: ['general', 'bug', 'feature', 'account', 'sync'],
      default: 'general'
    },
    message: {
      type: String,
      required: true
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'resolved', 'closed'],
      default: 'open'
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    responses: [{
      message: String,
      author: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }]
  }]
}, { timestamps: true });

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (inputPassword) {
  return await bcrypt.compare(inputPassword, this.password);
};

// Method to check if user is admin
userSchema.methods.isAdmin = function () {
  return this.role === "admin";
};

// Method to initialize default settings for new users
userSchema.methods.initializeDefaults = function () {
  if (!this.emailNotifications) {
    this.emailNotifications = {
      enabled: true,
      goalReminders: true,
      goalCompletions: true,
      deadlineAlerts: true,
      healthMilestones: true,
      dailySummary: false
    };
  }
  
  if (!this.appSettings) {
    this.appSettings = {
      darkMode: false,
      language: 'en',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      units: 'metric'
    };
  }
  
  if (!this.notifications) {
    this.notifications = {
      pushNotifications: true,
      syncAlerts: true,
      browserNotifications: true
    };
  }
  
  if (!this.privacy) {
    this.privacy = {
      profileVisibility: 'private',
      dataSharing: false,
      analyticsOptOut: false,
      googleFitSync: false
    };
  }
  
  return this;
};

// Method to get user's open support tickets
userSchema.methods.getOpenSupportTickets = function () {
  return this.supportTickets.filter(ticket => ticket.status === 'open');
};

// Method to get user's total support tickets count
userSchema.methods.getSupportTicketsCount = function () {
  return this.supportTickets.length;
};

// Static method to get all users (admin only)
userSchema.statics.getAllUsers = function () {
  return this.find({}, '-password');
};

// Static method to get user statistics
userSchema.statics.getUserStats = async function () {
  const totalUsers = await this.countDocuments();
  const adminUsers = await this.countDocuments({ role: "admin" });
  const regularUsers = await this.countDocuments({ role: "user" });
  
  return {
    total: totalUsers,
    admins: adminUsers,
    users: regularUsers
  };
};

// Static method to get support ticket statistics
userSchema.statics.getSupportStats = async function () {
  const pipeline = [
    { $unwind: '$supportTickets' },
    {
      $group: {
        _id: '$supportTickets.status',
        count: { $sum: 1 }
      }
    }
  ];
  
  const stats = await this.aggregate(pipeline);
  return stats.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});
};

const User = mongoose.model("User", userSchema);
export default User;
