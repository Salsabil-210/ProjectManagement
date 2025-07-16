# Task Management System

A modern, full-stack Task Management System with a sleek web interface and robust backend. Easily manage users, projects, and tasks with advanced security and seamless user experience.

## Features

- ✅ User authentication (login & logout)
- ✅ User management
- ✅ Project management
- ✅ Task management
- ✅ Modern, responsive UI
- ✅ High security with API keys
- ✅ PostgreSQL database integration

## Requirements

- Node.js (v14 or higher)
- PostgreSQL
- npm or yarn

## Getting Started

### 1. Database Setup

Create a PostgreSQL database named `task_management`:

```bash
createdb task_management
```

### 2. Backend Setup

```bash
cd backend
npm install
npm start
```

The backend server will run on [http://localhost:3000](http://localhost:3000)

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

## Project Structure

```
Backend/    # Node.js Express backend (API, DB, Auth)
frontend/   # React frontend (UI, API calls)
```

## Screenshots

<img width="908" height="744" alt="image" src="https://github.com/user-attachments/assets/86d7c4c7-e73e-4a47-ab78-c3241180798c" />


## Troubleshooting

- Ensure PostgreSQL is running and accessible.
- Check that environment variables (e.g., DB credentials, API keys) are set correctly.
- Use `npm install` in both backend and frontend before starting servers.
- For port conflicts, change the default ports in configuration files.

## Contributing

Contributions are welcome! To contribute:
1. Fork the repository
2. Create a new branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Contact

For questions, suggestions, or support, please open an issue or contact the maintainer at: [sosokhaled528@gmail.com]

