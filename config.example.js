// Configuration file for Smart Learning Platform
// Copy this file to config.js and update the values

module.exports = {
  // Server Configuration
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database Configuration
  database: {
    path: process.env.DB_PATH || './db/learning_platform.db',
    options: {
      verbose: process.env.NODE_ENV === 'development' ? console.log : null
    }
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'smart_india_hackathon_2025_secret_key_change_in_production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  
  // CORS Configuration
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
  },
  
  // PWA Configuration
  pwa: {
    name: process.env.PWA_NAME || 'Smart Learning Platform',
    shortName: process.env.PWA_SHORT_NAME || 'Smart Learning',
    description: process.env.PWA_DESCRIPTION || 'A gamified learning platform for rural schools',
    themeColor: process.env.PWA_THEME_COLOR || '#4CAF50',
    backgroundColor: process.env.PWA_BACKGROUND_COLOR || '#4CAF50'
  },
  
  // Feature Flags
  features: {
    analytics: process.env.ENABLE_ANALYTICS !== 'false',
    gamification: process.env.ENABLE_GAMIFICATION !== 'false',
    offlineMode: process.env.ENABLE_OFFLINE_MODE !== 'false',
    multilingual: process.env.ENABLE_MULTILINGUAL !== 'false'
  },
  
  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || './logs/app.log'
  },
  
  // Gamification Settings
  gamification: {
    pointsPerQuiz: 10,
    perfectScoreBonus: 25,
    dailyChallengePoints: 50,
    streakBonus: 10,
    levelUpThreshold: 100
  },
  
  // Quiz Settings
  quiz: {
    timeLimit: 300, // 5 minutes in seconds
    maxAttempts: 3,
    passingScore: 60
  },
  
  // Cache Settings
  cache: {
    staticFiles: 86400, // 24 hours
    apiResponses: 300,  // 5 minutes
    translations: 3600 // 1 hour
  }
};
