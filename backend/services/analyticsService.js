import Activity from '../models/Activity.js';
import Nutrition from '../models/Nutrition.js';
import Mood from '../models/Mood.js';
import Goal from '../models/Goal.js';

class AnalyticsService {
  
  // Basic correlation calculation function
  static calculateCorrelation(dataX, dataY) {
    if (dataX.length !== dataY.length || dataX.length === 0) {
      return 0;
    }

    const n = dataX.length;
    const sumX = dataX.reduce((a, b) => a + b, 0);
    const sumY = dataY.reduce((a, b) => a + b, 0);
    const sumXY = dataX.reduce((sum, x, i) => sum + x * dataY[i], 0);
    const sumXX = dataX.reduce((sum, x) => sum + x * x, 0);
    const sumYY = dataY.reduce((sum, y) => sum + y * y, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));

    return denominator === 0 ? 0 : numerator / denominator;
  }

  // Calculate comprehensive health score (0-100)
  static calculateHealthScore(fitnessData, nutritionData, moodData, goalData) {
    let score = 0;
    let components = 0;

    // Fitness component (25 points)
    if (fitnessData.length > 0) {
      const avgDuration = fitnessData.reduce((sum, activity) => sum + activity.duration, 0) / fitnessData.length;
      const fitnessScore = Math.min((avgDuration / 30) * 25, 25); // 30 min = full score
      score += fitnessScore;
      components++;
    }

    // Nutrition component (25 points)
    if (nutritionData.length > 0) {
      const avgCalories = nutritionData.reduce((sum, entry) => sum + entry.calories, 0) / nutritionData.length;
      const nutritionScore = Math.min((avgCalories / 2000) * 25, 25); // 2000 cal = full score
      score += nutritionScore;
      components++;
    }

    // Mood component (25 points)
    if (moodData.length > 0) {
      const avgMood = moodData.reduce((sum, entry) => sum + entry.moodLevel, 0) / moodData.length;
      const moodScore = (avgMood / 4) * 25; // 4 = max mood level
      score += moodScore;
      components++;
    }

    // Goal component (25 points)
    if (goalData.length > 0) {
      const completedGoals = goalData.filter(goal => goal.status === 'Completed').length;
      const goalScore = (completedGoals / goalData.length) * 25;
      score += goalScore;
      components++;
    }

    return components > 0 ? Math.round(score) : 0;
  }

  // Get comprehensive health insights
  static async getComprehensiveHealthInsights(userId, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Fetch all data types
      const [fitnessData, nutritionData, moodData, goalData] = await Promise.all([
        Activity.find({
          userId,
          $or: [
            { date: { $gte: startDate } },
            { createdAt: { $gte: startDate } }
          ]
        }).sort({ date: 1, createdAt: 1 }),

        Nutrition.find({
          userId,
          $or: [
            { date: { $gte: startDate } },
            { createdAt: { $gte: startDate } }
          ]
        }).sort({ date: 1, createdAt: 1 }),

        Mood.find({
          userId,
          $or: [
            { date: { $gte: startDate } },
            { createdAt: { $gte: startDate } }
          ]
        }).sort({ date: 1, createdAt: 1 }),

        Goal.find({ userId })
      ]);

      // Calculate correlations
      const fitnessMoodCorr = await this.getMoodFitnessCorrelation(userId, days);
      const nutritionMoodCorr = await this.getNutritionMoodCorrelation(userId, days);
      const nutritionEnergyCorr = await this.getNutritionEnergyCorrelation(userId, days);

      // Calculate health score
      const healthScore = this.calculateHealthScore(fitnessData, nutritionData, moodData, goalData);

      // Generate insights
      const insights = [
        {
          type: 'fitness-mood',
          title: 'Exercise & Mood Connection',
          icon: '🏃‍♂️',
          ...fitnessMoodCorr
        },
        {
          type: 'nutrition-mood',
          title: 'Nutrition & Mood Impact',
          icon: '🍎',
          ...nutritionMoodCorr
        },
        {
          type: 'nutrition-energy',
          title: 'Nutrition & Energy Levels',
          icon: '⚡',
          ...nutritionEnergyCorr
        }
      ].filter(insight => insight.correlation !== 0);

      return {
        healthScore,
        insights,
        dataQuality: {
          sufficient: insights.length >= 2,
          dataPoints: fitnessData.length + nutritionData.length + moodData.length,
          recommendation: insights.length >= 2 
            ? 'Great! You have enough data for meaningful insights' 
            : 'Log more activities across different wellness areas to get better insights'
        },
        trends: this.calculateTrends(fitnessData, nutritionData, moodData),
        recommendations: this.generateRecommendations(fitnessData, nutritionData, moodData, insights)
      };

    } catch (error) {
      console.error('Error calculating comprehensive insights:', error);
      return {
        healthScore: 0,
        insights: [],
        dataQuality: { sufficient: false, dataPoints: 0, recommendation: 'Unable to analyze data' },
        trends: {},
        recommendations: []
      };
    }
  }

  // Nutrition-Mood correlation
  static async getNutritionMoodCorrelation(userId, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const nutritionData = await Nutrition.find({
        userId,
        $or: [
          { date: { $gte: startDate } },
          { createdAt: { $gte: startDate } }
        ]
      });

      const moodData = await Mood.find({
        userId,
        $or: [
          { date: { $gte: startDate } },
          { createdAt: { $gte: startDate } }
        ]
      });

      const dailyData = this.groupNutritionMoodByDate(nutritionData, moodData);
      
      if (dailyData.length < 3) {
        return {
          correlation: 0,
          strength: 'Insufficient data',
          message: 'Need more nutrition and mood data for analysis',
          dataPoints: dailyData.length
        };
      }

      const calorieValues = dailyData.map(day => day.totalCalories);
      const moodValues = dailyData.map(day => day.avgMood);

      const correlation = this.calculateCorrelation(calorieValues, moodValues);
      
      return {
        correlation: Math.round(correlation * 100) / 100,
        strength: this.getCorrelationStrength(correlation),
        message: this.getNutritionMoodMessage(correlation),
        dataPoints: dailyData.length
      };

    } catch (error) {
      console.error('Error calculating nutrition-mood correlation:', error);
      return {
        correlation: 0,
        strength: 'Error',
        message: 'Unable to calculate nutrition-mood correlation'
      };
    }
  }

  // Nutrition-Energy correlation (using workout performance as energy indicator)
  static async getNutritionEnergyCorrelation(userId, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const nutritionData = await Nutrition.find({
        userId,
        $or: [
          { date: { $gte: startDate } },
          { createdAt: { $gte: startDate } }
        ]
      });

      const fitnessData = await Activity.find({
        userId,
        $or: [
          { date: { $gte: startDate } },
          { createdAt: { $gte: startDate } }
        ]
      });

      const dailyData = this.groupNutritionEnergyByDate(nutritionData, fitnessData);
      
      if (dailyData.length < 3) {
        return {
          correlation: 0,
          strength: 'Insufficient data',
          message: 'Need more nutrition and fitness data for analysis',
          dataPoints: dailyData.length
        };
      }

      const calorieValues = dailyData.map(day => day.totalCalories);
      const energyValues = dailyData.map(day => day.workoutIntensity);

      const correlation = this.calculateCorrelation(calorieValues, energyValues);
      
      return {
        correlation: Math.round(correlation * 100) / 100,
        strength: this.getCorrelationStrength(correlation),
        message: this.getNutritionEnergyMessage(correlation),
        dataPoints: dailyData.length
      };

    } catch (error) {
      console.error('Error calculating nutrition-energy correlation:', error);
      return {
        correlation: 0,
        strength: 'Error',
        message: 'Unable to calculate nutrition-energy correlation'
      };
    }
  }

  // Enhanced mood-fitness correlation (existing method updated)
  static async getMoodFitnessCorrelation(userId, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const fitnessData = await Activity.find({
        userId,
        $or: [
          { date: { $gte: startDate } },
          { createdAt: { $gte: startDate } }
        ]
      }).sort({ date: 1, createdAt: 1 });

      const moodData = await Mood.find({
        userId,
        $or: [
          { date: { $gte: startDate } },
          { createdAt: { $gte: startDate } }
        ]
      }).sort({ date: 1, createdAt: 1 });

      const dailyData = this.groupDataByDate(fitnessData, moodData);
      
      if (dailyData.length < 3) {
        return {
          correlation: 0,
          strength: 'Insufficient data',
          message: 'Need more data points for analysis',
          dataPoints: dailyData.length
        };
      }

      const fitnessValues = dailyData.map(day => day.totalDuration);
      const moodValues = dailyData.map(day => day.avgMood);

      const correlation = this.calculateCorrelation(fitnessValues, moodValues);
      
      return {
        correlation: Math.round(correlation * 100) / 100,
        strength: this.getCorrelationStrength(correlation),
        message: this.getCorrelationMessage(correlation),
        dataPoints: dailyData.length
      };

    } catch (error) {
      console.error('Error calculating mood-fitness correlation:', error);
      return {
        correlation: 0,
        strength: 'Error',
        message: 'Unable to calculate correlation'
      };
    }
  }

  // Helper functions for grouping data
  static groupDataByDate(fitnessData, moodData) {
    const dateMap = new Map();

    fitnessData.forEach(activity => {
      const dateKey = activity.date ? 
        new Date(activity.date).toDateString() : 
        new Date(activity.createdAt).toDateString();
        
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, {
          date: dateKey,
          totalDuration: 0,
          totalCalories: 0,
          workoutCount: 0,
          moodEntries: [],
          avgMood: 0
        });
      }
      const dayData = dateMap.get(dateKey);
      dayData.totalDuration += activity.duration;
      dayData.totalCalories += activity.calories;
      dayData.workoutCount += 1;
    });

    moodData.forEach(mood => {
      const dateKey = mood.date ? 
        new Date(mood.date).toDateString() : 
        new Date(mood.createdAt).toDateString();
        
      if (dateMap.has(dateKey)) {
        const dayData = dateMap.get(dateKey);
        dayData.moodEntries.push(mood.moodLevel);
      }
    });

    const result = [];
    dateMap.forEach(dayData => {
      if (dayData.moodEntries.length > 0 && dayData.workoutCount > 0) {
        dayData.avgMood = dayData.moodEntries.reduce((a, b) => a + b, 0) / dayData.moodEntries.length;
        result.push(dayData);
      }
    });

    return result.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  static groupNutritionMoodByDate(nutritionData, moodData) {
    const dateMap = new Map();

    nutritionData.forEach(nutrition => {
      const dateKey = nutrition.date ? 
        new Date(nutrition.date).toDateString() : 
        new Date(nutrition.createdAt).toDateString();
        
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, {
          date: dateKey,
          totalCalories: 0,
          mealCount: 0,
          moodEntries: [],
          avgMood: 0
        });
      }
      const dayData = dateMap.get(dateKey);
      dayData.totalCalories += nutrition.calories;
      dayData.mealCount += 1;
    });

    moodData.forEach(mood => {
      const dateKey = mood.date ? 
        new Date(mood.date).toDateString() : 
        new Date(mood.createdAt).toDateString();
        
      if (dateMap.has(dateKey)) {
        const dayData = dateMap.get(dateKey);
        dayData.moodEntries.push(mood.moodLevel);
      }
    });

    const result = [];
    dateMap.forEach(dayData => {
      if (dayData.moodEntries.length > 0 && dayData.mealCount > 0) {
        dayData.avgMood = dayData.moodEntries.reduce((a, b) => a + b, 0) / dayData.moodEntries.length;
        result.push(dayData);
      }
    });

    return result.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  static groupNutritionEnergyByDate(nutritionData, fitnessData) {
    const dateMap = new Map();

    nutritionData.forEach(nutrition => {
      const dateKey = nutrition.date ? 
        new Date(nutrition.date).toDateString() : 
        new Date(nutrition.createdAt).toDateString();
        
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, {
          date: dateKey,
          totalCalories: 0,
          mealCount: 0,
          workoutIntensity: 0,
          workoutCount: 0
        });
      }
      const dayData = dateMap.get(dateKey);
      dayData.totalCalories += nutrition.calories;
      dayData.mealCount += 1;
    });

    fitnessData.forEach(activity => {
      const dateKey = activity.date ? 
        new Date(activity.date).toDateString() : 
        new Date(activity.createdAt).toDateString();
        
      if (dateMap.has(dateKey)) {
        const dayData = dateMap.get(dateKey);
        dayData.workoutIntensity += activity.duration * (activity.calories / activity.duration);
        dayData.workoutCount += 1;
      }
    });

    const result = [];
    dateMap.forEach(dayData => {
      if (dayData.mealCount > 0 && dayData.workoutCount > 0) {
        dayData.workoutIntensity = dayData.workoutIntensity / dayData.workoutCount;
        result.push(dayData);
      }
    });

    return result.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  // Calculate trends
  static calculateTrends(fitnessData, nutritionData, moodData) {
    const trends = {};

    // Fitness trend
    if (fitnessData.length >= 2) {
      const recent = fitnessData.slice(-3);
      const older = fitnessData.slice(0, -3);
      const recentAvg = recent.reduce((sum, a) => sum + a.duration, 0) / recent.length;
      const olderAvg = older.length > 0 ? older.reduce((sum, a) => sum + a.duration, 0) / older.length : recentAvg;
      trends.fitness = recentAvg > olderAvg ? 'improving' : recentAvg < olderAvg ? 'declining' : 'stable';
    }

    // Nutrition trend
    if (nutritionData.length >= 2) {
      const recent = nutritionData.slice(-3);
      const older = nutritionData.slice(0, -3);
      const recentAvg = recent.reduce((sum, n) => sum + n.calories, 0) / recent.length;
      const olderAvg = older.length > 0 ? older.reduce((sum, n) => sum + n.calories, 0) / older.length : recentAvg;
      trends.nutrition = Math.abs(recentAvg - 2000) < Math.abs(olderAvg - 2000) ? 'improving' : 'declining';
    }

    // Mood trend
    if (moodData.length >= 2) {
      const recent = moodData.slice(-3);
      const older = moodData.slice(0, -3);
      const recentAvg = recent.reduce((sum, m) => sum + m.moodLevel, 0) / recent.length;
      const olderAvg = older.length > 0 ? older.reduce((sum, m) => sum + m.moodLevel, 0) / older.length : recentAvg;
      trends.mood = recentAvg > olderAvg ? 'improving' : recentAvg < olderAvg ? 'declining' : 'stable';
    }

    return trends;
  }

  // Generate recommendations
  static generateRecommendations(fitnessData, nutritionData, moodData, insights) {
    const recommendations = [];

    // Fitness recommendations
    if (fitnessData.length > 0) {
      const avgDuration = fitnessData.reduce((sum, a) => sum + a.duration, 0) / fitnessData.length;
      if (avgDuration < 30) {
        recommendations.push({
          type: 'fitness',
          priority: 'high',
          title: 'Increase Workout Duration',
          description: 'Try to exercise for at least 30 minutes per session for optimal health benefits.',
          action: 'Aim for 30+ minute workouts'
        });
      }
    }

    // Nutrition recommendations
    if (nutritionData.length > 0) {
      const avgCalories = nutritionData.reduce((sum, n) => sum + n.calories, 0) / nutritionData.length;
      if (avgCalories < 1500) {
        recommendations.push({
          type: 'nutrition',
          priority: 'medium',
          title: 'Consider Increasing Calorie Intake',
          description: 'Your average calorie intake seems low. Ensure you\'re eating enough to fuel your activities.',
          action: 'Aim for balanced 1800-2200 calories daily'
        });
      }
    }

    // Mood-based recommendations
    if (moodData.length > 0) {
      const avgMood = moodData.reduce((sum, m) => sum + m.moodLevel, 0) / moodData.length;
      if (avgMood < 3) {
        recommendations.push({
          type: 'mood',
          priority: 'high',
          title: 'Focus on Mood-Boosting Activities',
          description: 'Your mood levels could benefit from more positive activities. Consider exercise, social time, or hobbies.',
          action: 'Try mood-boosting activities daily'
        });
      }
    }

    return recommendations;
  }

  // Helper message functions
  static getCorrelationStrength(correlation) {
    const abs = Math.abs(correlation);
    if (abs >= 0.7) return 'Strong';
    if (abs >= 0.5) return 'Moderate';
    if (abs >= 0.3) return 'Weak';
    return 'Very Weak';
  }

  static getCorrelationMessage(correlation) {
    if (correlation >= 0.5) {
      return 'Your mood significantly improves on days you exercise more';
    } else if (correlation >= 0.3) {
      return 'There\'s a moderate positive connection between exercise and mood';
    } else if (correlation >= 0.1) {
      return 'Exercise shows a slight positive effect on your mood';
    } else if (correlation <= -0.3) {
      return 'Unusual pattern detected - consider reviewing your exercise routine';
    } else {
      return 'No clear pattern found between exercise and mood yet';
    }
  }

  static getNutritionMoodMessage(correlation) {
    if (correlation >= 0.5) {
      return 'Your nutrition significantly impacts your mood - balanced eating improves emotional well-being';
    } else if (correlation >= 0.3) {
      return 'There\'s a moderate connection between your nutrition and mood levels';
    } else if (correlation >= 0.1) {
      return 'Your diet shows a slight positive effect on your mood';
    } else {
      return 'No clear pattern found between nutrition and mood yet';
    }
  }

  static getNutritionEnergyMessage(correlation) {
    if (correlation >= 0.5) {
      return 'Your nutrition significantly affects your energy levels and workout performance';
    } else if (correlation >= 0.3) {
      return 'There\'s a moderate connection between your nutrition and energy levels';
    } else if (correlation >= 0.1) {
      return 'Your diet shows a slight positive effect on your energy levels';
    } else {
      return 'No clear pattern found between nutrition and energy yet';
    }
  }
}

export default AnalyticsService;
