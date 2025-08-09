// routes/healthSync.js
import express from 'express';
import { 
  getGoogleFitAuthUrl, 
  handleGoogleFitCallback, 
  syncGoogleFitData,
  getHealthSyncStatus,
  getRealTimeHealthData,
  disconnectGoogleFit  // ADD THIS IMPORT
} from '../controllers/healthSyncController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Google Fit routes
router.get('/google-fit/auth', requireAuth, getGoogleFitAuthUrl);
router.get('/google-fit/callback', handleGoogleFitCallback);
router.post('/google-fit/sync', requireAuth, syncGoogleFitData);
router.get('/status', requireAuth, getHealthSyncStatus);
router.get('/realtime', requireAuth, getRealTimeHealthData);

// ADD THIS: Disconnect route
router.delete('/google-fit/disconnect', requireAuth, disconnectGoogleFit);

export default router;
