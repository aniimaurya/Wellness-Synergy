import express from 'express';
import AnalyticsService from '../services/analyticsService.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/insights/comprehensive - Get comprehensive health insights
router.get('/comprehensive', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const days = parseInt(req.query.days) || 30;
    
    const insights = await AnalyticsService.getComprehensiveHealthInsights(userId, days);
    
    res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    console.error('Error fetching comprehensive insights:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating comprehensive insights'
    });
  }
});

// GET /api/insights/mood-fitness - Get mood-fitness correlation
router.get('/mood-fitness', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const days = parseInt(req.query.days) || 30;
    
    const correlation = await AnalyticsService.getMoodFitnessCorrelation(userId, days);
    
    res.json({
      success: true,
      data: {
        type: 'mood-fitness-correlation',
        period: `${days} days`,
        ...correlation
      }
    });
  } catch (error) {
    console.error('Error fetching mood-fitness correlation:', error);
    res.status(500).json({
      success: false,
      message: 'Error calculating mood-fitness correlation'
    });
  }
});

// GET /api/insights/summary - Get basic insights summary (updated)
router.get('/summary', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const days = parseInt(req.query.days) || 7;
    
    const comprehensiveInsights = await AnalyticsService.getComprehensiveHealthInsights(userId, days);
    
    res.json({
      success: true,
      data: {
        period: `${days} days`,
        healthScore: comprehensiveInsights.healthScore,
        insights: comprehensiveInsights.insights.map(insight => ({
          type: insight.type,
          title: insight.title,
          value: `${Math.abs(insight.correlation * 100).toFixed(0)}%`,
          strength: insight.strength,
          message: insight.message,
          icon: insight.icon
        })),
        dataQuality: comprehensiveInsights.dataQuality,
        trends: comprehensiveInsights.trends,
        recommendations: comprehensiveInsights.recommendations
      }
    });
  } catch (error) {
    console.error('Error fetching insights summary:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating insights summary'
    });
  }
});

// GET /api/insights/test - Test endpoint
router.get('/test', requireAuth, async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Enhanced analytics service is working!',
      user: req.user.id,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error in test endpoint:', error);
    res.status(500).json({
      success: false,
      message: 'Test endpoint failed'
    });
  }
});

export default router;
