/**
 * India AI Backend Server
 * Multilingual AI assistant backend with Firebase integration
 * Supports OpenAI and Gemini AI providers
 */

require('express-async-errors');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import middleware and routes
const { verifyToken } = require('./middleware/auth');
const { globalLimiter } = require('./middleware/rateLimit');
const chatRoutes = require('./routes/chat');
const { firebaseUtils } = require('./firebase');

// Initialize Express app
const app = express();

// ========================================
// SECURITY MIDDLEWARE
// ========================================

app.use(helmet());

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',');

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ========================================
// BODY PARSER MIDDLEWARE
// ========================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ========================================
// REQUEST LOGGING MIDDLEWARE
// ========================================

app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`
    );
  });

  next();
});

// ========================================
// RATE LIMITING
// ========================================

app.use(globalLimiter);

// ========================================
// HEALTH CHECK ENDPOINTS
// ========================================

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

app.get('/api/health', async (req, res) => {
  try {
    const stats = await firebaseUtils.getStats();

    res.json({
      success: true,
      message: 'API is healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        status: 'connected',
        totalUsers: stats.totalUsers,
        totalChats: stats.totalChats,
      },
      api: {
        version: process.env.API_VERSION || 'v1',
        providers: {
          openai: !!process.env.OPENAI_API_KEY,
          gemini: !!process.env.GEMINI_API_KEY,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Health check failed',
      error: error.message,
    });
  }
});

// ========================================
// API ROUTES
// ========================================

app.use('/api/chat', verifyToken, chatRoutes);

app.get('/api/info', (req, res) => {
  res.json({
    success: true,
    api: {
      name: 'India AI Backend',
      version: process.env.API_VERSION || 'v1',
      description: 'Multilingual AI assistant backend for India',
    },
    supportedLanguages: {
      en: 'English',
      hi: 'Hindi (हिंदी)',
      bn: 'Bengali (বাংলা)',
      ta: 'Tamil (தமிழ்)',
      te: 'Telugu (తెలుగు)',
      mr: 'Marathi (मराठी)',
      gu: 'Gujarati (ગુજરાતી)',
      pa: 'Punjabi (ਪੰਜਾਬੀ)',
      ur: 'Urdu (اردو)',
      cc: 'Chhattisgarhi (छत्तीसगढ़ी)',
    },
    aiProviders: ['openai', 'gemini'],
    endpoints: {
      chat: {
        send: 'POST /api/chat',
        history: 'GET /api/chat/history',
        delete: 'DELETE /api/chat/:chatId',
        languages: 'GET /api/chat/languages',
      },
      health: {
        basic: 'GET /health',
        detailed: 'GET /api/health',
      },
    },
    documentation: 'https://github.com/devkaransidar12345-cmyk/vibeedit-ai',
  });
});

// ========================================
// 404 ERROR HANDLER
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    code: 'NOT_FOUND',
    path: req.path,
    method: req.method,
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((error, req, res, next) => {
  console.error('❌ Error:', error);

  if (error.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      error: 'CORS policy violation',
      code: 'CORS_ERROR',
    });
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON in request body',
      code: 'INVALID_JSON',
    });
  }

  if (error.code?.startsWith('auth/')) {
    return res.status(401).json({
      success: false,
      error: 'Authentication error',
      code: error.code,
      message: error.message,
    });
  }

  if (error.message?.includes('API error')) {
    return res.status(503).json({
      success: false,
      error: 'AI provider error',
      code: 'AI_PROVIDER_ERROR',
      message: error.message,
    });
  }

  res.status(error.status || 500).json({
    success: false,
    error: error.message || 'Internal server error',
    code: error.code || 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  });
});

// ========================================
// START SERVER
// ========================================

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════╗');
  console.log('║      INDIA AI BACKEND SERVER       ║');
  console.log('╚════════════════════════════════════╝');
  console.log('');
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 CORS Origins: ${allowedOrigins.join(', ')}`);
  console.log(`🤖 AI Providers:`);
  console.log(`   - OpenAI: ${process.env.OPENAI_API_KEY ? '✅' : '❌'}`);
  console.log(`   - Gemini: ${process.env.GEMINI_API_KEY ? '✅' : '❌'}`);
  console.log(`📚 Default Provider: ${process.env.DEFAULT_AI_PROVIDER || 'openai'}`);
  console.log(`🔐 Firebase: ${process.env.FIREBASE_PROJECT_ID ? '✅' : '❌'}`);
  console.log(`📊 Rate Limiting: ${process.env.RATE_LIMIT_REQUESTS || 100} requests per ${process.env.RATE_LIMIT_WINDOW_MINUTES || 15} minutes`);
  console.log('');
  console.log('Endpoints:');
  console.log(`  GET  /health`);
  console.log(`  GET  /api/health`);
  console.log(`  GET  /api/info`);
  console.log(`  POST /api/chat`);
  console.log(`  GET  /api/chat/history`);
  console.log(`  GET  /api/chat/languages`);
  console.log(`  DELETE /api/chat/:chatId`);
  console.log('');
});

// ========================================
// GRACEFUL SHUTDOWN
// ========================================

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = app;
