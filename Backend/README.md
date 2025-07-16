# Task Management Backend

## Overview
This is the backend for the Task Management application. It provides RESTful APIs for user authentication, project management, and task tracking. The backend is built with Node.js, Express, and PostgreSQL.

## Features
- User registration and login (with JWT authentication)
- Access and refresh token system for secure authentication
- Admin and regular user roles
- Project and task CRUD operations
- Password reset via email
- API key security middleware
- Rate limiting and security best practices

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd Task\ management/Backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the `Backend` directory with the following variables:
   ```env
   PORT=3001
   DATABASE_URL=postgres://<user>:<password>@localhost:5432/<dbname>
   JWT_SECRET=your_jwt_secret
   REFRESH_TOKEN_SECRET=your_refresh_token_secret
   API_KEY=your_api_key
   FROM_EMAIL=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_gmail_app_password
   NODE_ENV=development
   ```

4. **Run database migrations:**
   ```bash
   node scripts/run-migrations.js
   ```

5. **Start the server:**
   ```bash
   npm start
   ```

## Authentication Flow
- **Login:**
  - User logs in with email and password.
  - Server returns an access token (short-lived) and a refresh token (long-lived).
  - Tokens are sent as HTTP-only cookies.
- **Access Token:**
  - Used for authenticating API requests.
  - Expires after 15 minutes.
- **Refresh Token:**
  - Used to obtain a new access token when the old one expires.
  - Expires after 7 days.
  - Endpoint: `POST /api/auth/refresh-token`
- **Logout:**
  - Access and refresh tokens are invalidated and cookies are cleared.

## API Endpoints
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive tokens
- `POST /api/auth/logout` — Logout and invalidate tokens
- `POST /api/auth/refresh-token` — Get a new access token using a refresh token
- `POST /api/auth/forgot-password` — Request password reset code
- `POST /api/auth/verify-reset-code` — Verify password reset code
- `POST /api/auth/set-new-password` — Set a new password
- Project and task endpoints (see code for details)

## Security Notes
- All API requests require a valid API key in the `X-API-Key` header.
- Use HTTPS in production for secure cookie transmission.
- Refresh tokens are not stored in the database (stateless approach).

## License
MIT 