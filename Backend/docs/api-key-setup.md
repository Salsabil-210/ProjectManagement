# API Key Setup Guide

## Overview
The Task Management API now requires an API key for all requests as an additional security layer. This provides protection against unauthorized access and helps track API usage.

## Setup Instructions

### 1. Backend Setup

Add the following environment variable to your `.env` file:

```bash
# API Security
API_KEY=your_secure_api_key_here
```

**Important:** 
- Use a strong, random API key (at least 32 characters)
- Keep your API key secret and never commit it to version control
- Use different API keys for development, staging, and production

### 2. Frontend Setup

Add the following environment variable to your Frontend `.env` file:

```bash
REACT_APP_API_KEY=your_secure_api_key_here
```

**Note:** The API key must be the same in both Backend and Frontend.

### 3. Generating a Secure API Key

You can generate a secure API key using Node.js:

```javascript
const crypto = require('crypto');
const apiKey = crypto.randomBytes(32).toString('hex');
console.log('Your API Key:', apiKey);
```

Or use an online generator (for development only).

## How It Works

### Request Flow
1. Frontend sends request with API key in header: `X-API-Key: your_api_key`
2. Backend middleware validates the API key
3. If valid, request proceeds to authentication/authorization
4. If invalid, request is rejected with 401 error

### Security Features
- **Rate Limiting**: Prevents abuse with request limits
- **API Key Validation**: Ensures only authorized clients can access the API
- **JWT Authentication**: User-specific authentication after API key validation
- **Secure Headers**: Additional security headers via Helmet

## Error Responses

### Missing API Key
```json
{
  "success": false,
  "message": "API key is required"
}
```

### Invalid API Key
```json
{
  "success": false,
  "message": "Invalid API key"
}
```

## Testing

### Using cURL
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your_api_key_here" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Using Postman
1. Add header: `X-API-Key` with value: `your_api_key_here`
2. Send your request normally

## Best Practices

1. **Rotate API Keys**: Change API keys periodically
2. **Environment Separation**: Use different keys for different environments
3. **Monitor Usage**: Track API key usage for security
4. **Secure Storage**: Store API keys securely in environment variables
5. **Access Control**: Limit API key access to necessary personnel only

## Troubleshooting

### Common Issues

1. **401 Unauthorized**: Check if API key is correct and included in headers
2. **Missing Environment Variable**: Ensure API_KEY is set in .env file
3. **Frontend/Backend Mismatch**: Verify API keys match between frontend and backend

### Debug Mode
For development, you can temporarily disable API key validation by commenting out the middleware in `server.js`:

```javascript
// Comment out this line for debugging
// app.use('/api/auth', validateApiKey, authRoutes);
``` 