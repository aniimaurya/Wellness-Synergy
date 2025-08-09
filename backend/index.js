import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Import Routes
import userRoutes from './routes/userRoutes.js';
import fitnessRoutes from './routes/fitnessRoutes.js';
import nutritionRoutes from './routes/nutritionRoutes.js';
import moodRoutes from './routes/moodRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import insightsRoutes from './routes/insightsRoutes.js';
import healthSyncRoutes from './routes/healthSync.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { startNotificationScheduler } from './services/notificationScheduler.js';

dotenv.config();


// Debug environment variables loading
console.log('=== Environment Variables Debug ===');
console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID || 'MISSING');
console.log('GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? 'Present' : 'MISSING'); 
console.log('GOOGLE_REDIRECT_URI:', process.env.GOOGLE_REDIRECT_URI || 'MISSING');
console.log('Total env vars loaded:', Object.keys(process.env).filter(key => key.startsWith('GOOGLE_')).length);
console.log('===================================');

// Add this after your existing Google Fit debug code in index.js
console.log('=== Email Environment Variables Debug ===');
console.log('EMAIL_USER:', process.env.EMAIL_USER || 'MISSING');
console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? 'Present' : 'MISSING');
console.log('FRONTEND_URL:', process.env.FRONTEND_URL || 'MISSING');
console.log('==========================================');



const app = express();

// Enhanced CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));



// Handle preflight requests
app.options('*', cors());

// Parse JSON bodies
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Route setup - Using consolidate authentication
app.use('/api/auth', userRoutes);  // Changed from authRoutes to userRoutes
app.use('/api/fitness', fitnessRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/users', userRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/health', healthSyncRoutes);
app.use('/api/notifications', notificationRoutes);

// Simple debug route
app.get('/', (req, res) => {
  res.send('Wellness Synergy Backend is up 🚀');
});

// Clean MongoDB connection (removed deprecated options)
mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log('MongoDB connected');

  // Start notification scheduler
  startNotificationScheduler();

  app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  });
}).catch(err => console.error('MongoDB connection error:', err));
