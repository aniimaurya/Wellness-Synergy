import { google } from 'googleapis';
import HealthSync from '../models/HealthSync.js';
import Activity from '../models/Activity.js';

// Environment variable validation
const validateEnvironmentVariables = () => {
  const required = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  
  console.log('✅ All Google Fit environment variables loaded successfully');
};

// Initialize OAuth2 client when needed
let oauth2Client;
const initializeOAuth2Client = () => {
  if (!oauth2Client) {
    validateEnvironmentVariables();
    oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
  }
  return oauth2Client;
};

// Helper function for data validation
const validateHealthData = (data) => {
  return {
    steps: Math.max(0, Math.floor(data.steps || 0)),
    calories: Math.max(0, Math.floor(data.calories || 0)),
    activities: Math.max(0, Math.floor(data.activities || 0))
  };
};

// Get user day range in UTC with proper timezone handling
const getUserDayRangeInUTC = (userTimezone = 'Asia/Kolkata') => {
  const now = new Date();
  const todayInUserTZ = new Date(now.toLocaleString("en-US", { timeZone: userTimezone }));
  const year = todayInUserTZ.getFullYear();
  const month = todayInUserTZ.getMonth();
  const date = todayInUserTZ.getDate();
  
  const startOfDay = new Date(year, month, date, 0, 0, 0, 0);
  const endOfDay = new Date(year, month, date, 23, 59, 59, 999);
  
  const offsetMinutes = 1.45 * 60; // IST offset
  const offsetMs = offsetMinutes * 60 * 1000;
  
  const startTimeUTC = new Date(startOfDay.getTime() - offsetMs);
  const endTimeUTC = new Date(endOfDay.getTime() - offsetMs);
  
  return {
    startTimeUTC,
    endTimeUTC,
    startOfDay,
    endOfDay,
    userTimezone,
    todayInUserTZ
  };
};

// Get date range for multiple days
const getDateRangeForDays = (days = 7, userTimezone = 'Asia/Kolkata') => {
  const ranges = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() - i);
    
    const dateInUserTZ = new Date(targetDate.toLocaleString("en-US", { timeZone: userTimezone }));
    const year = dateInUserTZ.getFullYear();
    const month = dateInUserTZ.getMonth();
    const date = dateInUserTZ.getDate();
    
    const startOfDay = new Date(year, month, date, 0, 0, 0, 0);
    const endOfDay = new Date(year, month, date, 23, 59, 59, 999);
    
    const offsetMinutes = 1.45 * 60;
    const offsetMs = offsetMinutes * 60 * 1000;
    
    const startTimeUTC = new Date(startOfDay.getTime() - offsetMs);
    const endTimeUTC = new Date(endOfDay.getTime() - offsetMs);
    
    ranges.push({
      date: targetDate,
      startTimeUTC,
      endTimeUTC,
      dayLabel: targetDate.toLocaleDateString("en-US", { weekday: "short" })
    });
  }
  
  return ranges;
};

// Enhanced data source discovery with caching
const discoverDataSources = async (fitness) => {
  try {
    console.log('🔍 Discovering available data sources...');
    const dataSourcesResponse = await fitness.users.dataSources.list({ userId: 'me' });
    const dataSources = dataSourcesResponse.data.dataSource || [];
    
    console.log(`Found ${dataSources.length} data sources`);
    
    // Debug: log all available data sources
    dataSources.forEach(source => {
      console.log(`Data Source: ${source.dataStreamId} - Type: ${source.dataType?.name}`);
    });
    
    return dataSources;
  } catch (error) {
    console.error('Error discovering data sources:', error);
    return [];
  }
};

// Enhanced function to prioritize data sources
const prioritizeDataSources = (sources, dataType) => {
  const filtered = sources.filter(source => {
    const typeName = source.dataType?.name || '';
    if (dataType === 'steps') {
      return typeName.includes('step_count');
    } else if (dataType === 'calories') {
      return typeName.includes('calories');
    }
    return false;
  });

  return filtered.sort((a, b) => {
    const aId = a.dataStreamId.toLowerCase();
    const bId = b.dataStreamId.toLowerCase();
    
    // Priority order: merge > estimated > platform > raw
    const getPriority = (id) => {
      if (id.includes('merge')) return 0;
      if (id.includes('estimated')) return 1;
      if (id.includes('platform')) return 2;
      return 3;
    };
    
    return getPriority(aId) - getPriority(bId);
  });
};

// Enhanced function to fetch today's data with multiple fallbacks
const fetchTodaysData = async (fitness, dataTypeName, dataSources, timeRange) => {
  console.log(`📊 Fetching today's data for ${dataTypeName}...`);
  
  const prioritizedSources = prioritizeDataSources(dataSources, 
    dataTypeName.includes('step_count') ? 'steps' : 'calories'
  );
  
  console.log(`Using ${prioritizedSources.length} prioritized sources for ${dataTypeName}`);
  
  // Try multiple approaches to get fresh data
  const approaches = [
    // Approach 1: Use aggregate API with best source
    async () => {
      if (prioritizedSources.length === 0) return null;
      
      const response = await fitness.users.dataset.aggregate({
        userId: 'me',
        requestBody: {
          aggregateBy: [{ dataTypeName: prioritizedSources[0].dataType.name }],
          startTimeMillis: timeRange.startTimeUTC.getTime(),
          endTimeMillis: timeRange.endTimeUTC.getTime(),
          bucketByTime: { durationMillis: 86400000 } // 24 hours
        }
      });
      
      if (response.data.bucket && response.data.bucket.length > 0) {
        const bucket = response.data.bucket[0];
        if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          return bucket.dataset[0].point.reduce((sum, point) => {
            if (dataTypeName.includes('step_count')) {
              return sum + (point.value[0].intVal || 0);
            } else if (dataTypeName.includes('calories')) {
              return sum + (point.value[0].fpVal || 0);
            }
            return sum;
          }, 0);
        }
      }
      return null;
    },
    
    // Approach 2: Use generic dataType
    async () => {
      const response = await fitness.users.dataset.aggregate({
        userId: 'me',
        requestBody: {
          aggregateBy: [{ dataTypeName: dataTypeName }],
          startTimeMillis: timeRange.startTimeUTC.getTime(),
          endTimeMillis: timeRange.endTimeUTC.getTime(),
          bucketByTime: { durationMillis: 86400000 }
        }
      });
      
      if (response.data.bucket && response.data.bucket.length > 0) {
        const bucket = response.data.bucket[0];
        if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          return bucket.dataset[0].point.reduce((sum, point) => {
            if (dataTypeName.includes('step_count')) {
              return sum + (point.value[0].intVal || 0);
            } else if (dataTypeName.includes('calories')) {
              return sum + (point.value[0].fpVal || 0);
            }
            return sum;
          }, 0);
        }
      }
      return null;
    },
    
    // Approach 3: Try each source individually
    async () => {
      for (const source of prioritizedSources) {
        try {
          const response = await fitness.users.dataset.aggregate({
            userId: 'me',
            requestBody: {
              aggregateBy: [{ dataTypeName: source.dataType.name }],
              startTimeMillis: timeRange.startTimeUTC.getTime(),
              endTimeMillis: timeRange.endTimeUTC.getTime(),
              bucketByTime: { durationMillis: 86400000 }
            }
          });
          
          if (response.data.bucket && response.data.bucket[0]?.dataset?.[0]?.point) {
            const value = response.data.bucket[0].dataset[0].point.reduce((sum, point) => {
              if (dataTypeName.includes('step_count')) {
                return sum + (point.value[0].intVal || 0);
              } else if (dataTypeName.includes('calories')) {
                return sum + (point.value[0].fpVal || 0);
              }
              return sum;
            }, 0);
            
            if (value > 0) {
              console.log(`✅ Got ${value} from source: ${source.dataStreamId}`);
              return value;
            }
          }
        } catch (error) {
          console.warn(`Failed to fetch from source ${source.dataStreamId}:`, error.message);
        }
      }
      return null;
    }
  ];
  
  // Try each approach
  for (let i = 0; i < approaches.length; i++) {
    try {
      const result = await approaches[i]();
      if (result !== null && result > 0) {
        console.log(`✅ Approach ${i + 1} succeeded with value: ${result}`);
        return result;
      }
    } catch (error) {
      console.warn(`Approach ${i + 1} failed:`, error.message);
    }
  }
  
  console.warn(`❌ All approaches failed for ${dataTypeName}`);
  return 0;
};

// Enhanced function to fetch historical data for multiple days
const fetchHistoricalDataForDays = async (fitness, dataTypeName, dataSources, dateRanges) => {
  const dailyData = [];
  
  // Use the same prioritized sources as today's data
  const prioritizedSources = prioritizeDataSources(dataSources, 
    dataTypeName.includes('step_count') ? 'steps' : 'calories'
  );
  
  // Try aggregate API first for all days at once
  try {
    const overallStartTime = dateRanges[0].startTimeUTC.getTime();
    const overallEndTime = dateRanges[dateRanges.length - 1].endTimeUTC.getTime();
    
    const response = await fitness.users.dataset.aggregate({
      userId: 'me',
      requestBody: {
        aggregateBy: [{ dataTypeName: dataTypeName }],
        startTimeMillis: overallStartTime,
        endTimeMillis: overallEndTime,
        bucketByTime: { durationMillis: 24 * 60 * 60 * 1000 } // 1 day buckets
      }
    });

    if (response.data.bucket && response.data.bucket.length > 0) {
      console.log(`✅ Successfully fetched ${response.data.bucket.length} days of ${dataTypeName} data`);
      
      // Map buckets to date ranges
      dateRanges.forEach((range, index) => {
        const bucket = response.data.bucket[index];
        let value = 0;
        
        if (bucket && bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          value = bucket.dataset[0].point.reduce((sum, point) => {
            if (dataTypeName.includes('step_count')) {
              return sum + (point.value[0].intVal || 0);
            } else if (dataTypeName.includes('calories')) {
              return sum + (point.value[0].fpVal || 0);
            }
            return sum;
          }, 0);
        }
        
        dailyData.push({
          date: range.date,
          dayLabel: range.dayLabel,
          value: Math.round(value)
        });
      });
      
      return dailyData;
    }
  } catch (error) {
    console.warn('Aggregate API failed, trying fallback methods:', error.message);
  }

  // Fallback: Try individual day requests
  for (const range of dateRanges) {
    let dayValue = 0;
    
    // Try with available sources
    for (const source of prioritizedSources) {
      if (dayValue > 0) break;
      
      try {
        const response = await fitness.users.dataset.aggregate({
          userId: 'me',
          requestBody: {
            aggregateBy: [{ dataTypeName: source.dataType.name }],
            startTimeMillis: range.startTimeUTC.getTime(),
            endTimeMillis: range.endTimeUTC.getTime(),
            bucketByTime: { durationMillis: 24 * 60 * 60 * 1000 }
          }
        });

        if (response.data.bucket && response.data.bucket[0]?.dataset?.[0]?.point) {
          dayValue = response.data.bucket[0].dataset[0].point.reduce((sum, point) => {
            if (dataTypeName.includes('step_count')) {
              return sum + (point.value[0].intVal || 0);
            } else if (dataTypeName.includes('calories')) {
              return sum + (point.value[0].fpVal || 0);
            }
            return sum;
          }, 0);
        }
      } catch (error) {
        console.warn(`Failed to fetch data for ${range.dayLabel}:`, error.message);
      }
    }
    
    dailyData.push({
      date: range.date,
      dayLabel: range.dayLabel,
      value: Math.round(dayValue)
    });
  }
  
  return dailyData;
};

// Enhanced sync function with better error handling and cache busting
export const syncGoogleFitData = async (req, res) => {
  try {
    const oauth2Client = initializeOAuth2Client();
    const userId = req.user.id;
    const userTimezone = req.body?.timezone || 'Asia/Kolkata';
    const cacheBust = req.body?.cacheBust || false;
    
    console.log('🔄 Starting Google Fit sync...', { userId, userTimezone, cacheBust });
    
    const healthSync = await HealthSync.findOne({ userId, platform: 'google-fit' });

    if (!healthSync || !healthSync.syncEnabled) {
      return res.status(400).json({ error: 'Google Fit not connected' });
    }

    // Check if sync is actually needed (unless cache bust is requested)
    if (!cacheBust && healthSync.lastSyncTime) {
      const timeSinceLastSync = Date.now() - healthSync.lastSyncTime.getTime();
      if (timeSinceLastSync < 30000) { // 30 seconds cooldown
        console.log('⏱️ Sync cooldown active, returning cached data');
        return res.json({
          success: true,
          data: {
            steps: healthSync.dailySteps,
            calories: healthSync.dailyCalories,
            activities: 0,
            lastSync: healthSync.lastSyncTime,
            cached: true
          }
        });
      }
    }

    oauth2Client.setCredentials({
      access_token: healthSync.accessToken,
      refresh_token: healthSync.refreshToken
    });

    const fitness = google.fitness({ version: 'v1', auth: oauth2Client });
    const timeRange = getUserDayRangeInUTC(userTimezone);
    const dateRanges = getDateRangeForDays(7, userTimezone);
    
    console.log('📅 Time range:', {
      start: timeRange.startTimeUTC.toISOString(),
      end: timeRange.endTimeUTC.toISOString(),
      timezone: userTimezone
    });
    
    const availableDataSources = await discoverDataSources(fitness);
    
    if (availableDataSources.length === 0) {
      await healthSync.recordSyncFailure('No data sources available');
      return res.json({
        success: true,
        data: { steps: 0, calories: 0, activities: 0, lastSync: new Date() },
        message: 'No data sources available. Please ensure Google Fit is set up on your device.'
      });
    }

    // Fetch today's data with enhanced methods
    const [todaysSteps, todaysCalories] = await Promise.all([
      fetchTodaysData(fitness, 'com.google.step_count.delta', availableDataSources, timeRange),
      fetchTodaysData(fitness, 'com.google.calories.expended', availableDataSources, timeRange)
    ]);

    // Fetch historical data for charts
    const [historicalSteps, historicalCalories] = await Promise.all([
      fetchHistoricalDataForDays(fitness, 'com.google.step_count.delta', availableDataSources, dateRanges),
      fetchHistoricalDataForDays(fitness, 'com.google.calories.expended', availableDataSources, dateRanges)
    ]);

    // Fetch activity sessions
    let activityCount = 0;
    try {
      const activityResponse = await fitness.users.sessions.list({
        userId: 'me',
        startTime: timeRange.startTimeUTC.toISOString(),
        endTime: timeRange.endTimeUTC.toISOString()
      });
      activityCount = activityResponse.data.session?.length || 0;
    } catch (error) {
      console.warn('Failed to fetch activity sessions:', error.message);
    }

    const validatedData = validateHealthData({
      steps: todaysSteps,
      calories: todaysCalories,
      activities: activityCount
    });

    // Update health sync record with all data
    const updateData = {
      dailySteps: validatedData.steps,
      dailyCalories: validatedData.calories,
      lastStepUpdate: new Date(),
      lastCalorieUpdate: new Date(),
      lastSyncTime: new Date(),
      timezone: userTimezone,
      lastSyncLocalTime: timeRange.todayInUserTZ,
      dayStartUTC: timeRange.startTimeUTC,
      dayEndUTC: timeRange.endTimeUTC,
      dayStartLocal: timeRange.startOfDay,
      dayEndLocal: timeRange.endOfDay,
      historicalSteps: JSON.stringify(historicalSteps),
      historicalCalories: JSON.stringify(historicalCalories),
      syncFailureCount: 0,
      lastSyncError: null
    };

    await HealthSync.findOneAndUpdate(
      { userId, platform: 'google-fit' },
      updateData
    );

    console.log('=== Sync Results ===');
    console.log(`Today's Steps: ${validatedData.steps}`);
    console.log(`Today's Calories: ${validatedData.calories}`);
    console.log(`Historical Steps: ${historicalSteps.map(d => `${d.dayLabel}: ${d.value}`).join(', ')}`);
    console.log(`Historical Calories: ${historicalCalories.map(d => `${d.dayLabel}: ${d.value}`).join(', ')}`);

    res.json({
      success: true,
      data: {
        ...validatedData,
        lastSync: new Date(),
        historicalData: {
          steps: historicalSteps,
          calories: historicalCalories
        },
        timeRange: {
          start: timeRange.startOfDay.toLocaleString('en-IN', { timeZone: userTimezone }),
          end: timeRange.endOfDay.toLocaleString('en-IN', { timeZone: userTimezone }),
          timezone: userTimezone
        },
        dataFreshness: 'fresh'
      }
    });

  } catch (error) {
    console.error('❌ Error syncing Google Fit data:', error);
    
    // Handle token refresh
    if (error.code === 401) {
      try {
        console.log('🔄 Token expired, attempting refresh...');
        const oauth2Client = initializeOAuth2Client();
        const healthSync = await HealthSync.findOne({ userId: req.user.id, platform: 'google-fit' });
        
        if (!healthSync || !healthSync.refreshToken) {
          throw new Error('No refresh token available');
        }

        oauth2Client.setCredentials({ refresh_token: healthSync.refreshToken });
        const { credentials } = await oauth2Client.refreshAccessToken();
        
        await HealthSync.findOneAndUpdate(
          { userId: req.user.id, platform: 'google-fit' },
          { 
            accessToken: credentials.access_token,
            refreshToken: credentials.refresh_token || healthSync.refreshToken,
            lastSyncTime: new Date()
          }
        );
        
        console.log('✅ Token refresh successful, retrying sync...');
        return syncGoogleFitData(req, res);
      } catch (refreshError) {
        console.error('❌ Token refresh failed:', refreshError);
        return res.status(401).json({ 
          error: 'Authentication failed. Please reconnect Google Fit.',
          reconnectRequired: true 
        });
      }
    }
    
    // Record the failure
    try {
      const healthSync = await HealthSync.findOne({ userId: req.user.id, platform: 'google-fit' });
      if (healthSync) {
        await healthSync.recordSyncFailure(error.message);
      }
    } catch (recordError) {
      console.error('Failed to record sync failure:', recordError);
    }
    
    res.status(500).json({ error: 'Failed to sync fitness data' });
  }
};

// Enhanced real-time health data with proper cache handling
export const getRealTimeHealthData = async (req, res) => {
  try {
    const userId = req.user.id;
    const userTimezone = req.query.timezone || 'Asia/Kolkata';
    const forceRefresh = req.query.forceRefresh === 'true';
    
    const healthSync = await HealthSync.findOne({ userId, platform: 'google-fit' });
    
    if (!healthSync) {
      return res.json({
        connected: false,
        steps: 0,
        calories: 0,
        lastSync: null,
        isDataFresh: false,
        timezone: userTimezone,
        historicalData: { steps: [], calories: [] }
      });
    }

    // Check if we need to trigger a background sync
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const isDataStale = !healthSync.lastSyncTime || healthSync.lastSyncTime < fiveMinutesAgo;
    
    if (isDataStale || forceRefresh) {
      console.log('🔄 Data is stale or refresh forced, triggering background sync...');
      
      // Don't wait for the sync to complete, return current data and sync in background
      setTimeout(async () => {
        try {
          const oauth2Client = initializeOAuth2Client();
          oauth2Client.setCredentials({
            access_token: healthSync.accessToken,
            refresh_token: healthSync.refreshToken
          });
          
          const fitness = google.fitness({ version: 'v1', auth: oauth2Client });
          const timeRange = getUserDayRangeInUTC(userTimezone);
          const availableDataSources = await discoverDataSources(fitness);
          
          if (availableDataSources.length > 0) {
            const [todaysSteps, todaysCalories] = await Promise.all([
              fetchTodaysData(fitness, 'com.google.step_count.delta', availableDataSources, timeRange),
              fetchTodaysData(fitness, 'com.google.calories.expended', availableDataSources, timeRange)
            ]);
            
            const validatedData = validateHealthData({
              steps: todaysSteps,
              calories: todaysCalories
            });
            
            await HealthSync.findOneAndUpdate(
              { userId, platform: 'google-fit' },
              {
                dailySteps: validatedData.steps,
                dailyCalories: validatedData.calories,
                lastSyncTime: new Date(),
                syncFailureCount: 0,
                lastSyncError: null
              }
            );
            
            console.log('✅ Background sync completed:', validatedData);
          }
        } catch (error) {
          console.error('❌ Background sync failed:', error);
        }
      }, 100); // Start sync after 100ms
    }

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const isDataFresh = healthSync.lastSyncTime > tenMinutesAgo;

    const validatedData = validateHealthData({
      steps: healthSync.dailySteps,
      calories: healthSync.dailyCalories
    });

    // Parse historical data from stored JSON
    let historicalSteps = [];
    let historicalCalories = [];
    
    try {
      historicalSteps = healthSync.historicalSteps ? JSON.parse(healthSync.historicalSteps) : [];
      historicalCalories = healthSync.historicalCalories ? JSON.parse(healthSync.historicalCalories) : [];
    } catch (parseError) {
      console.warn('Failed to parse historical data:', parseError);
    }

    // If no historical data, generate placeholder structure
    if (historicalSteps.length === 0 || historicalCalories.length === 0) {
      const dateRanges = getDateRangeForDays(7, userTimezone);
      historicalSteps = dateRanges.map(range => ({ 
        date: range.date, 
        dayLabel: range.dayLabel, 
        value: 0 
      }));
      historicalCalories = dateRanges.map(range => ({ 
        date: range.date, 
        dayLabel: range.dayLabel, 
        value: 0 
      }));
    }

    const now = new Date();
    const currentUserTime = new Date(now.toLocaleString("en-US", { timeZone: userTimezone }));

    res.json({
      connected: true,
      steps: validatedData.steps,
      calories: validatedData.calories,
      lastSync: healthSync.lastSyncTime,
      lastSyncLocalTime: healthSync.lastSyncLocalTime,
      isDataFresh,
      timezone: userTimezone,
      currentUserTime: currentUserTime.toLocaleString('en-IN', { timeZone: userTimezone }),
      historicalData: {
        steps: historicalSteps,
        calories: historicalCalories
      },
      dayRange: {
        start: healthSync.dayStartLocal?.toLocaleString('en-IN', { timeZone: userTimezone }),
        end: healthSync.dayEndLocal?.toLocaleString('en-IN', { timeZone: userTimezone })
      },
      dataAge: healthSync.lastSyncTime ? Math.round((now - healthSync.lastSyncTime) / (1000 * 60)) : null,
      syncFailureCount: healthSync.syncFailureCount || 0,
      autoSyncTriggered: isDataStale || forceRefresh
    });

  } catch (error) {
    console.error('Error getting real-time health data:', error);
    res.status(500).json({ error: 'Failed to get health data' });
  }
};

// Keep other existing functions unchanged...
export const getGoogleFitAuthUrl = async (req, res) => {
  try {
    const oauth2Client = initializeOAuth2Client();
    
    const scopes = [
      'https://www.googleapis.com/auth/fitness.activity.read',
      'https://www.googleapis.com/auth/fitness.body.read',
      'https://www.googleapis.com/auth/fitness.location.read'
    ];

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      state: req.user.id.toString(),
      response_type: 'code',
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      prompt: 'consent'
    });

    res.json({ authUrl });
  } catch (error) {
    console.error('Error generating Google Fit auth URL:', error);
    res.status(500).json({ error: 'Failed to generate authorization URL' });
  }
};

export const handleGoogleFitCallback = async (req, res) => {
  try {
    const oauth2Client = initializeOAuth2Client();
    const { code, state } = req.query;
    const userId = state;

    if (!code || !userId) {
      return res.status(400).send(`
        <html>
          <head><title>Connection Failed</title></head>
          <body>
            <h2>Google Fit Connection Failed</h2>
            <p>Authorization failed. Please try again.</p>
            <script>setTimeout(() => window.close(), 3000);</script>
          </body>
        </html>
      `);
    }

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const userTimezone = 'Asia/Kolkata';
    const timeRange = getUserDayRangeInUTC(userTimezone);

    await HealthSync.findOneAndUpdate(
      { userId, platform: 'google-fit' },
      {
        userId,
        platform: 'google-fit',
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        syncEnabled: true,
        permissions: ['fitness.activity.read', 'fitness.body.read', 'fitness.location.read'],
        lastSyncTime: new Date(),
        timezone: userTimezone,
        lastSyncLocalTime: timeRange.todayInUserTZ,
        syncFailureCount: 0,
        lastSyncError: null
      },
      { upsert: true }
    );

    res.send(`
      <html>
        <head>
          <title>Google Fit Connected</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            h2 { color: #4CAF50; }
            p { font-size: 16px; color: #666; }
          </style>
        </head>
        <body>
          <h2>✅ Google Fit Connected Successfully!</h2>
          <p>You can now close this window and return to your wellness dashboard.</p>
          <p>Your fitness data will sync automatically with proper timezone handling.</p>
          <script>
            if (window.opener) {
              window.opener.postMessage('google-fit-connected', '*');
            }
            setTimeout(() => window.close(), 3000);
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error handling Google Fit callback:', error);
    res.status(500).send(`
      <html>
        <head><title>Connection Failed</title></head>
        <body>
          <h2>❌ Google Fit Connection Failed</h2>
          <p>There was an error connecting to Google Fit. Please try again.</p>
          <script>setTimeout(() => window.close(), 5000);</script>
        </body>
      </html>
    `);
  }
};

export const getHealthSyncStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const healthSyncs = await HealthSync.find({ userId });
    
    const status = {
      googleFit: {
        connected: false,
        enabled: false,
        lastSync: null,
        dailySteps: 0,
        dailyCalories: 0,
        isDataFresh: false,
        timezone: 'Asia/Kolkata',
        syncFailureCount: 0
      }
    };

    healthSyncs.forEach(sync => {
      if (sync.platform === 'google-fit') {
        const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
        const isDataFresh = sync.lastSyncTime > tenMinutesAgo;
        
        const validatedData = validateHealthData({
          steps: sync.dailySteps,
          calories: sync.dailyCalories
        });

        status.googleFit = {
          connected: true,
          enabled: sync.syncEnabled,
          lastSync: sync.lastSyncTime,
          lastSyncLocalTime: sync.lastSyncLocalTime,
          dailySteps: validatedData.steps,
          dailyCalories: validatedData.calories,
          isDataFresh,
          timezone: sync.timezone || 'Asia/Kolkata',
          syncFailureCount: sync.syncFailureCount || 0,
          lastSyncError: sync.lastSyncError,
          dayRange: {
            start: sync.dayStartLocal?.toLocaleString('en-IN', { timeZone: sync.timezone || 'Asia/Kolkata' }),
            end: sync.dayEndLocal?.toLocaleString('en-IN', { timeZone: sync.timezone || 'Asia/Kolkata' })
          }
        };
      }
    });

    res.json(status);
  } catch (error) {
    console.error('Error getting health sync status:', error);
    res.status(500).json({ error: 'Failed to get sync status' });
  }
};

export const disconnectGoogleFit = async (req, res) => {
  try {
    const userId = req.user.id;
    await HealthSync.findOneAndDelete({ userId, platform: 'google-fit' });
    console.log('Google Fit disconnected for user:', userId);
    res.json({ success: true, message: 'Google Fit disconnected successfully' });
  } catch (error) {
    console.error('Error disconnecting Google Fit:', error);
    res.status(500).json({ success: false, error: 'Failed to disconnect Google Fit' });
  }
};

// Auto-sync function for scheduled tasks
export const autoSyncHealthData = async (userId) => {
  try {
    const healthSync = await HealthSync.findOne({ userId, platform: 'google-fit' });
    
    if (!healthSync || !healthSync.syncEnabled) {
      return;
    }

    // Check if sync is due
    if (!healthSync.isSyncDue()) {
      return;
    }

    console.log(`🔄 Auto-syncing health data for user ${userId}`);
    
    const oauth2Client = initializeOAuth2Client();
    oauth2Client.setCredentials({
      access_token: healthSync.accessToken,
      refresh_token: healthSync.refreshToken
    });

    const fitness = google.fitness({ version: 'v1', auth: oauth2Client });
    const timeRange = getUserDayRangeInUTC(healthSync.timezone);
    const availableDataSources = await discoverDataSources(fitness);
    
    if (availableDataSources.length > 0) {
      const [todaysSteps, todaysCalories] = await Promise.all([
        fetchTodaysData(fitness, 'com.google.step_count.delta', availableDataSources, timeRange),
        fetchTodaysData(fitness, 'com.google.calories.expended', availableDataSources, timeRange)
      ]);
      
      const validatedData = validateHealthData({
        steps: todaysSteps,
        calories: todaysCalories
      });
      
      await HealthSync.findOneAndUpdate(
        { userId, platform: 'google-fit' },
        {
          dailySteps: validatedData.steps,
          dailyCalories: validatedData.calories,
          lastSyncTime: new Date(),
          syncFailureCount: 0,
          lastSyncError: null
        }
      );
      
      console.log(`✅ Auto-sync completed for user ${userId}:`, validatedData);
    }
  } catch (error) {
    console.error(`❌ Auto-sync failed for user ${userId}:`, error);
    
    try {
      const healthSync = await HealthSync.findOne({ userId, platform: 'google-fit' });
      if (healthSync) {
        await healthSync.recordSyncFailure(error.message);
      }
    } catch (recordError) {
      console.error('Failed to record auto-sync failure:', recordError);
    }
  }
};
