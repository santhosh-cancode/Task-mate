# TaskMate – Smart Task Manager

TaskMate is a smart task management application designed to help users organize tasks, manage priorities, track deadlines, and monitor productivity.

## Features

- User Registration and Login
- JWT-based Authentication
- Personal Task Management
- Create, Edit, and Delete Tasks
- Mark Tasks as Completed
- Task Priority Management
- Due Date Tracking
- Search and Filter Tasks
- Dashboard with Task Statistics
- Calendar View
- Productivity Analytics
- Multi-user Support

## Tech Stack

**Frontend**
- React.js
- CSS
- Recharts
- Lucide React

**Backend**
- Python
- Flask
- Flask-JWT-Extended
- SQLite

## Project Structure

```text
TaskMate/
├── backend/
│   └── app.py
├── src/
│   ├── components/
│   ├── pages/
│   ├── App.js
│   └── App.css
├── package.json
└── README.md
```

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/santhosh-cancode/Task-mate.git
cd Task-mate
```

### 2. Frontend setup

```bash
npm install
npm start
```

### 3. Backend setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment and install the required Python packages.

Configure your environment variables, including `JWT_SECRET_KEY`, before starting the Flask backend.

```bash
python app.py
```

## Project Goal

To build a simple and practical productivity application with secure user authentication and personal task tracking.

## Developer

**Santhosh S.**

GitHub: https://github.com/santhosh-cancode

LinkedIn: https://www.linkedin.com/in/santhosh-s-201951278/
