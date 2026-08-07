# Task Management System

A full-stack task management application with authentication, project management, task management, and password reset functionality.

## Features

* User registration & login
* JWT authentication & refresh tokens
* Password reset via email
* Admin user management
* Project management
* Task management
* Email notifications
* Security & validation

## Tech Stack

### Backend

* Node.js
* Express.js
* PostgreSQL
* JWT
* Nodemailer
* Winston
* Helmet

### Frontend

* React.js
* React Router
* Axios

## Setup

### 1. Clone the project

```bash
git clone <repository-url>
cd task-management
```

### 2. Backend

```bash
cd Backend
npm install
```

Create a `.env` file:

```env
DB_USER=your_db_user
DB_HOST=localhost
DB_NAME=task_management
DB_PASSWORD=your_db_password
DB_PORT=5432

JWT_SECRET=your_jwt_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

FROM_EMAIL=your-email@gmail.com
GMAIL_APP_PASSWORD=your-gmail-app-password

API_KEY=your_api_key

NODE_ENV=development
PORT=3000
```

Create the database and tables:

```bash
npm run create-tables
```

Generate an API key:

```bash
npm run generate-api-key
```

Start the backend:

```bash
npm run dev
```

Backend runs on:

```text
http://localhost:3000
```

### 3. Frontend

```bash
cd frontend
npm install
```

Create `.env`:

```env
REACT_APP_API_KEY=your_api_key
```

Start the frontend:

```bash
npm start
```

## Main API Routes

### Authentication

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/forgot-password
POST   /api/auth/verify-reset-code
POST   /api/auth/set-new-password
POST   /api/auth/refresh-token
```

### Users

```text
POST   /api/auth/addUser
GET    /api/auth/all
PUT    /api/auth/updateUser/:id
DELETE /api/auth/deleteUser/:userId
```

### Projects

```text
GET    /api/projects/getprojects
POST   /api/projects/addprojects
PUT    /api/projects/updateprojects
DELETE /api/projects/deleteprojects
```

### Tasks

```text
GET    /api/tasks/gettasks
POST   /api/tasks/addtask
PUT    /api/tasks/updatetasks
DELETE /api/tasks/deletetasks
```

## Security

* JWT authentication
* Password hashing with bcrypt
* Rate limiting
* CORS protection
* Helmet
* Input validation
* SQL injection protection
* XSS protection



