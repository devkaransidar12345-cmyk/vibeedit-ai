````markdown
# India AI Backend - Phase 1

Secure multilingual AI assistant backend built with Node.js, Express, and Firebase. Supports 10 Indian languages with OpenAI and Gemini API integration.

## 🚀 Features

- ✅ **Multilingual Support**: Hindi, English, Bengali, Tamil, Telugu, Marathi, Gujarati, Punjabi, Urdu, Chhattisgarhi
- ✅ **AI Providers**: OpenAI (GPT-4, GPT-3.5) and Google Gemini
- ✅ **Firebase Integration**: Authentication & Firestore database
- ✅ **Rate Limiting**: Multiple strategies for API protection
- ✅ **Chat History**: Persistent storage with Firestore
- ✅ **Security**: Helmet, CORS, token verification
- ✅ **Error Handling**: Comprehensive error responses
- ✅ **Input Validation**: Joi schema validation
- ✅ **Production Ready**: Environment configuration, logging, graceful shutdown

## 📋 Prerequisites

- **Node.js**: v16.0.0 or higher
- **npm**: v8.0.0 or higher
- **Firebase Project**: With Firestore and Authentication enabled
- **OpenAI API Key**: (https://platform.openai.com/api-keys)
- **Google Gemini API Key**: (https://makersuite.google.com/app/apikey)

## 📦 Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment Variables
```bash
cp .env.example .env
```

Edit `.env` and fill in your credentials:

```env
# Server
PORT=5000
NODE_ENV=development

# Firebase
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-service-account-email
FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com

# OpenAI
OPENAI_API_KEY=sk-your-api-key
OPENAI_MODEL=gpt-3.5-turbo

# Gemini
GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-pro

# Default Provider
DEFAULT_AI_PROVIDER=openai

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW_MINUTES=15
CHAT_RATE_LIMIT=50
```

### 3. Firebase Setup

#### Get Service Account Credentials:
1. Go to Firebase Console → Project Settings
2. Click "Service Accounts" tab
3. Click "Generate New Private Key"
4. Copy the JSON credentials to `.env`:
   - `FIREBASE_PROJECT_ID`: `project_id`
   - `FIREBASE_PRIVATE_KEY`: `private_key` (with `\n` escaped)
   - `FIREBASE_CLIENT_EMAIL`: `client_email`

#### Create Firestore Collections:
```javascript
// Collections needed:
- users: Stores user profiles
- chat_history: Stores chat messages and AI responses
- settings: App configuration
```

## 🏃 Running the Server

### Development Mode (with hot reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

Expected output:
```
╔════════════════════════════════════╗
║      INDIA AI BACKEND SERVER       ║
╚════════════════════════════════════╝

✅ Server running on http://localhost:5000
📝 Environment: development
🌐 CORS Origins: http://localhost:3000, http://localhost:3001
🤖 AI Providers:
   - OpenAI: ✅
   - Gemini: ✅
📚 Default Provider: openai
🔐 Firebase: ✅
📊 Rate Limiting: 100 requests per 15 minutes
```

## 📡 API Endpoints

### Health Check

#### GET /health
Basic health check
```bash
curl http://localhost:5000/health
```

Response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-10T12:00:00.000Z",
  "environment": "development"
}
```

#### GET /api/health
Detailed health check with database status
```bash
curl http://localhost:5000/api/health
```

Response:
```json
{
  "success": true,
  "message": "API is healthy",
  "timestamp": "2024-01-10T12:00:00.000Z",
  "database": {
    "status": "connected",
    "totalUsers": 42,
    "totalChats": 156
  },
  "api": {
    "version": "v1",
    "providers": {
      "openai": true,
      "gemini": true
    }
  }
}
```

### Chat Endpoints

#### POST /api/chat
Send message to AI and get response

**Requires**: Authentication header with Firebase ID token

```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ID_TOKEN" \
  -d '{
    "message": "नमस्ते, कैसे हो?",
    "language": "hi",
    "provider": "openai"
  }'
```

**Request Body**:
```json
{
  "message": "What is the capital of India?",
  "language": "en",
  "provider": "openai",
  "conversationId": "optional-conversation-uuid",
  "systemPrompt": "Optional custom system prompt"
}
```

**Supported Languages**:
- `en` - English
- `hi` - Hindi (हिंदी)
- `bn` - Bengali (বাংলা)
- `ta` - Tamil (தமிழ்)
- `te` - Telugu (తెలుగు)
- `mr` - Marathi (मराठी)
- `gu` - Gujarati (ગુજરાતી)
- `pa` - Punjabi (ਪੰਜਾਬੀ)
- `ur` - Urdu (اردو)
- `cc` - Chhattisgarhi (छत्तीसगढ़ी)

**AI Providers**:
- `openai` - OpenAI GPT models
- `gemini` - Google Gemini

**Response**:
```json
{
  "success": true,
  "conversationId": "550e8400-e29b-41d4-a716-446655440000",
  "chatId": "chat-doc-id",
  "message": {
    "user": "What is the capital of India?",
    "ai": "The capital of India is New Delhi..."
  },
  "language": "en",
  "provider": "openai",
  "tokenUsage": {
    "promptTokens": 12,
    "completionTokens": 45,
    "totalTokens": 57
  },
  "timestamp": "2024-01-10T12:00:00.000Z"
}
```

#### GET /api/chat/history
Get chat history for authenticated user

```bash
curl http://localhost:5000/api/chat/history?limit=50 \
  -H "Authorization: Bearer YOUR_ID_TOKEN"
```

**Query Parameters**:
- `limit` (optional): Number of messages to fetch (default: 50, max: 500)

**Response**:
```json
{
  "success": true,
  "count": 5,
  "history": [
    {
      "id": "chat-doc-id",
      "userId": "user-uid",
      "userMessage": "Hello",
      "aiResponse": "Hello! How can I help you?",
      "language": "en",
      "provider": "openai",
      "createdAt": "2024-01-10T12:00:00.000Z"
    }
  ],
  "timestamp": "2024-01-10T12:00:00.000Z"
}
```

#### GET /api/chat/languages
Get list of supported languages

```bash
curl http://localhost:5000/api/chat/languages
```

**Response**:
```json
{
  "success": true,
  "languages": {
    "en": { "name": "English", "nativeName": "English" },
    "hi": { "name": "Hindi", "nativeName": "हिंदी" },
    ...
  },
  "count": 10
}
```

#### DELETE /api/chat/:chatId
Delete a specific chat message

```bash
curl -X DELETE http://localhost:5000/api/chat/chat-doc-id \
  -H "Authorization: Bearer YOUR_ID_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "message": "Chat message deleted successfully",
  "chatId": "chat-doc-id",
  "timestamp": "2024-01-10T12:00:00.000Z"
}
```

### Info Endpoint

#### GET /api/info
Get API information and available endpoints

```bash
curl http://localhost:5000/api/info
```

**Response**:
```json
{
  "success": true,
  "api": {
    "name": "India AI Backend",
    "version": "v1",
    "description": "Multilingual AI assistant backend for India"
  },
  "supportedLanguages": { ... },
  "aiProviders": ["openai", "gemini"],
  "endpoints": { ... }
}
```

## 🔐 Authentication

### Getting Firebase ID Token

```javascript
// In your frontend (using Firebase Auth)
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const auth = getAuth();
const userCredential = await signInWithEmailAndPassword(auth, email, password);
const idToken = await userCredential.user.getIdToken();

// Use token in API calls
const response = await fetch('http://localhost:5000/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${idToken}`
  },
  body: JSON.stringify({
    message: 'Hello',
    language: 'en',
    provider: 'openai'
  })
});
```

## ⚙️ Configuration Guide

### Firebase Configuration

Set up Firebase Firestore with these collections:

**users** collection:
```javascript
{
  uid: "user-id",
  email: "user@example.com",
  displayName: "User Name",
  language: "en",
  createdAt: timestamp,
  preferences: {
    darkMode: false,
    language: "en"
  }
}
```

**chat_history** collection:
```javascript
{
  userId: "user-id",
  userMessage: "Hello",
  aiResponse: "Hi there!",
  language: "en",
  provider: "openai",
  tokens: {
    prompt: 10,
    completion: 20,
    total: 30
  },
  createdAt: timestamp
}
```

### Rate Limiting Configuration

Adjust in `.env`:

```env
# Global rate limit
RATE_LIMIT_REQUESTS=100        # Max requests
RATE_LIMIT_WINDOW_MINUTES=15   # Per time window

# Chat endpoint limit
CHAT_RATE_LIMIT=50             # Requests per hour
```

### CORS Configuration

Update `ALLOWED_ORIGINS` for your frontend URLs:

```env
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,https://yourdomain.com
```

## 📁 Project Structure

```
backend/
├── server.js                 # Main Express app
├── firebase.js               # Firebase initialization
├── package.json              # Dependencies
├── .env.example              # Environment template
├── .env                      # Local environment (not committed)
├── middleware/
│   ├── auth.js              # Firebase authentication
│   └── rateLimit.js         # Rate limiting strategies
└── routes/
    └── chat.js              # Chat endpoints
```

## 🛡️ Security Best Practices

✅ **Implemented**:
- Firebase token verification on all protected routes
- Helmet.js for HTTP headers security
- CORS with origin whitelist
- Rate limiting to prevent abuse
- Input validation with Joi schemas
- Environment variables for secrets (no hardcoded keys)
- Graceful error handling
- Request logging and monitoring
- SQL injection protection (using Firestore)
- XSS protection via Helmet

⚠️ **Additional Security Measures**:
1. Always use HTTPS in production
2. Regularly rotate API keys
3. Monitor rate limit alerts
4. Implement request signing if needed
5. Use VPC/private networks for database
6. Enable Firebase security rules
7. Keep dependencies updated

## 📊 Monitoring and Logging

### View Logs

Development mode shows detailed logs:
```
[2024-01-10T12:00:00.000Z] POST /api/chat - 200 (245ms)
[AUTH] User: user-123 | Email: user@example.com | Method: POST | Path: /api/chat
```

### Check Server Status

```bash
# Basic health check
curl http://localhost:5000/health

# Detailed health with database info
curl http://localhost:5000/api/health
```

## 🐛 Troubleshooting

### Firebase Connection Error

**Error**: "Firebase initialization error: Missing credentials"

**Solution**:
1. Check `.env` file has all Firebase variables
2. Verify private key has escaped newlines (`\n`)
3. Check Firebase project ID is correct

### API Key Not Working

**Error**: "OpenAI API error: Invalid API key"

**Solution**:
1. Verify API key in `.env`
2. Check key hasn't been revoked in console
3. Ensure key has correct permissions

### CORS Error

**Error**: "CORS policy: Origin not allowed"

**Solution**:
1. Add your frontend URL to `ALLOWED_ORIGINS` in `.env`
2. Restart server after changes
3. Clear browser cache

### Rate Limit Exceeded

**Error**: "429 Too many requests"

**Solution**:
1. Wait for rate limit window to reset
2. Adjust `RATE_LIMIT_REQUESTS` in `.env` if needed
3. For production, implement request queuing

## 📚 API Examples

### JavaScript (Fetch)

```javascript
const sendMessage = async (message, language) => {
  const idToken = await getIdToken(); // From Firebase Auth
  
  const response = await fetch('http://localhost:5000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`
    },
    body: JSON.stringify({
      message: message,
      language: language,
      provider: 'openai'
    })
  });
  
  const data = await response.json();
  return data;
};
```

### cURL

```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "message": "Hello",
    "language": "en",
    "provider": "openai"
  }'
```

### Python

```python
import requests

headers = {
    'Content-Type': 'application/json',
    'Authorization': f'Bearer {id_token}'
}

payload = {
    'message': 'Hello',
    'language': 'en',
    'provider': 'openai'
}

response = requests.post(
    'http://localhost:5000/api/chat',
    headers=headers,
    json=payload
)

print(response.json())
```

## 🚀 Deployment

### Heroku Deployment

```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create app
heroku create india-ai-backend

# Set environment variables
heroku config:set FIREBASE_PROJECT_ID=your-project-id
heroku config:set OPENAI_API_KEY=your-key
# ... set other variables

# Deploy
git push heroku main
```

### Docker Deployment

```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package.json .
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t india-ai-backend .
docker run -p 5000:5000 --env-file .env india-ai-backend
```

## 📝 License

MIT License - feel free to use this project for your own purposes

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Made with ❤️ for India** 🇮🇳
````
