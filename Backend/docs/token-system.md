# Access Token & Refresh Token System

## Overview
The system now uses a dual-token authentication system for enhanced security:
- **Access Token**: Short-lived (15 minutes) for API requests
- **Refresh Token**: Long-lived (7 days) for token renewal

## Token Flow

### 1. Login Process
```
User Login → Server validates credentials → 
Returns Access Token (15min) + Refresh Token (7 days)
```

### 2. API Request Flow
```
Client Request → Check Access Token → 
If Valid: Process Request
If Expired: Use Refresh Token → Get New Access Token
```

### 3. Token Refresh Process
```
Access Token Expired → Send Refresh Token → 
Server validates Refresh Token → Returns New Access Token
```

## Security Features

### Access Token
- **Duration**: 15 minutes
- **Purpose**: API authentication
- **Storage**: HTTP-only cookies + localStorage
- **Security**: Short lifespan limits exposure

### Refresh Token
- **Duration**: 7 days
- **Purpose**: Token renewal
- **Storage**: HTTP-only cookies
- **Security**: Longer lifespan but more secure storage

## Implementation Details

### Backend Configuration

#### Environment Variables
```bash
JWT_SECRET=your_jwt_secret_key
REFRESH_TOKEN_SECRET=your_refresh_token_secret
```

#### Token Generation
```javascript
const generateAccessToken = (userId) => {
    return jwt.sign(
        { user: userId },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
    );
};

const generateRefreshToken = (userId) => {
    return jwt.sign(
        { user: userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' }
    );
};
```

### Frontend Configuration

#### Token Storage
```javascript
// Store tokens after login
localStorage.setItem('accessToken', response.data.accessToken);
localStorage.setItem('refreshToken', response.data.refreshToken);

// Use access token for API requests
const headers = {
    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
    'X-API-Key': API_KEY
};
```

#### Token Refresh
```javascript
export const refreshAccessToken = async () => {
    const response = await axios.post('/api/auth/refresh-token', {}, {
        withCredentials: true // Important for cookies
    });
    
    if (response.data.accessToken) {
        localStorage.setItem('accessToken', response.data.accessToken);
    }
    
    return response.data;
};
```

## API Endpoints

### Authentication Endpoints
- `POST /api/auth/login` - Login and get tokens
- `POST /api/auth/logout` - Logout and invalidate tokens
- `POST /api/auth/refresh-token` - Refresh access token

### Protected Endpoints
All protected endpoints require:
1. Valid API Key in `X-API-Key` header
2. Valid Access Token in `Authorization` header or cookies

## Error Handling

### Access Token Expired
```json
{
    "success": false,
    "message": "Access token expired. Please refresh your token."
}
```

### Invalid Refresh Token
```json
{
    "success": false,
    "message": "Invalid or expired refresh token"
}
```

### Token Blacklisted
```json
{
    "success": false,
    "message": "Access token has been invalidated. Please log in again."
}
```

## Best Practices

### Security
1. **Never store refresh tokens in localStorage** (use HTTP-only cookies)
2. **Rotate refresh tokens** periodically
3. **Implement token blacklisting** for logout
4. **Use HTTPS** in production
5. **Set appropriate cookie flags** (httpOnly, secure, sameSite)

### Implementation
1. **Automatic token refresh** before expiration
2. **Graceful error handling** for token failures
3. **Clear tokens** on logout or refresh failure
4. **Monitor token usage** for security

### Frontend Integration
```javascript
// Axios interceptor for automatic token refresh
axios.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401 && 
            error.response?.data?.message?.includes('expired')) {
            try {
                await refreshAccessToken();
                // Retry original request
                return axios.request(error.config);
            } catch (refreshError) {
                // Redirect to login
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);
```

## Troubleshooting

### Common Issues

1. **Token not found**: Check localStorage and cookies
2. **Refresh token expired**: User must login again
3. **CORS issues**: Ensure withCredentials is set
4. **Cookie not sent**: Check domain and path settings

### Debug Mode
For development, you can temporarily extend token lifetimes:
```javascript
// Development only
{ expiresIn: '1h' } // Access token
{ expiresIn: '30d' } // Refresh token
``` 