# Task Management System

A full-stack task management application with user authentication, project management, and password reset functionality.

## Features

- 🔐 User Authentication (Login/Register)
- 🔑 Password Reset via Email
- 👥 User Management (Admin)
- 📋 Project Management
- ✅ Task Management
- 🔄 JWT Token Refresh
- 📧 Email Notifications
- 🛡️ Security Features

## Tech Stack

### Backend
- Node.js + Express
- PostgreSQL
- JWT Authentication
- Nodemailer (Email)
- Winston (Logging)
- Helmet (Security)

### Frontend
- React.js
- React Router
- Axios (API calls)
- Modern UI/UX

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL
- Gmail account (for email functionality)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd task-management
```

### 2. Backend Setup

#### Install Dependencies
```bash
cd Backend
npm install
```

<<<<<<< HEAD
#### Environment Variables
Create a `.env` file in the Backend directory:
```env
# Database
DB_USER=your_db_user
DB_HOST=localhost
DB_NAME=task_management
DB_PASSWORD=your_db_password
DB_PORT=5432

# JWT Secrets
JWT_SECRET=your_jwt_secret_key_here
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here

# Email Configuration
FROM_EMAIL=your-email@gmail.com
GMAIL_APP_PASSWORD=your-gmail-app-password

# API Key
API_KEY=your_api_key_here

# Server
NODE_ENV=development
PORT=3000
```

#### Database Setup
1. Create a PostgreSQL database named `task_management`
2. Run the table creation script:
```bash
npm run create-tables
```

#### Generate API Key
```bash
npm run generate-api-key
```

#### Start Backend Server
```bash
npm run dev
```
=======
The backend server will run on [http://localhost:3000](http://localhost:3000)
>>>>>>> a027eb68dfc6a36e6cbea34e11023e1dc7a41916

### 3. Frontend Setup

#### Install Dependencies
```bash
cd frontend
npm install
```

#### Environment Variables
Create a `.env` file in the frontend directory:
```env
REACT_APP_API_KEY=your_api_key_here
```

#### Start Frontend Development Server
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/forgot-password` - Send reset code
- `POST /api/auth/verify-reset-code` - Verify reset code
- `POST /api/auth/set-new-password` - Reset password
- `POST /api/auth/refresh-token` - Refresh JWT token

### User Management (Admin)
- `POST /api/auth/addUser` - Add new user
- `GET /api/auth/all` - Get all users
- `PUT /api/auth/updateUser/:id` - Update user
- `DELETE /api/auth/deleteUser/:userId` - Delete user

<<<<<<< HEAD
### Projects
- `GET /api/projects/getprojects` - Get all projects
- `POST /api/projects/addprojects` - Add new project
- `PUT /api/projects/updateprojects` - Update project
- `DELETE /api/projects/deleteprojects` - Delete project

### Tasks
- `GET /api/tasks/gettasks` - Get all tasks
- `POST /api/tasks/addtask` - Add new task
- `PUT /api/tasks/updatetasks` - Update task
- `DELETE /api/tasks/deletetasks` - Delete task

## Password Reset Flow

1. User clicks "Forgot Password" on login page
2. User enters email address
3. System sends 6-digit reset code via email
4. User enters the reset code
5. User sets new password
6. User is redirected to login page

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation
- SQL injection prevention
- XSS protection

## Email Configuration

To use Gmail for sending emails:

1. Enable 2-Step Verification on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password
3. Use the app password in your `.env` file
=======
<img width="908" height="744" alt="image" src="https://github.com/user-attachments/assets/86d7c4c7-e73e-4a47-ab78-c3241180798c" />

>>>>>>> a027eb68dfc6a36e6cbea34e11023e1dc7a41916

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check PostgreSQL is running
   - Verify database credentials in `.env`
   - Ensure database exists

2. **Email Not Sending**
   - Check Gmail app password
   - Verify FROM_EMAIL in `.env`
   - Check Gmail account settings

3. **JWT Token Issues**
   - Verify JWT_SECRET in `.env`
   - Check token expiration settings

4. **CORS Errors**
   - Ensure frontend URL is allowed in backend CORS settings
   - Check API_URL in frontend config

## Development

### Backend Development
```bash
cd Backend
npm run dev
```

### Frontend Development
```bash
cd frontend
npm start
```

### Database Changes
After modifying database schema, run:
```bash
cd Backend
npm run create-tables
```

## Production Deployment

1. Set `NODE_ENV=production` in backend `.env`
2. Configure production database
3. Set up proper SSL certificates
4. Configure production email settings
5. Build frontend: `npm run build`
6. Deploy using PM2 or similar process manager

## License

This project is licensed under the ISC License.

