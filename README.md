# Smart Task Management System

A Python Flask web application for managing tasks with authentication, PostgreSQL storage, REST APIs, Pandas/NumPy analytics, WebSocket live updates, and a responsive frontend.

## Features

- User registration, login, and logout
- PostgreSQL-backed users and tasks
- REST APIs to add, update, delete, and list tasks
- Task fields: title, description, priority, status, and created date
- Analytics built with Pandas and NumPy
- WebSocket notifications for live task updates
- Classy responsive dashboard with personalized greeting, progress focus panel, search, filters, and toast feedback

## Tech Stack

- Python
- Flask
- Flask-SQLAlchemy
- Flask-Login
- Flask-SocketIO
- PostgreSQL
- Pandas
- NumPy

## Project Structure

```text
smart-task-management-system/
├── app/
│   ├── static/
│   ├── templates/
│   ├── __init__.py
│   ├── analytics.py
│   ├── api.py
│   ├── auth.py
│   ├── models.py
│   ├── routes.py
│   └── sockets.py
├── database/
│   └── schema.sql
├── .env.example
├── config.py
├── requirements.txt
└── run.py
```

## Setup

1. Create and activate a virtual environment.

```bash
python -m venv .venv
.venv\Scripts\activate
```

2. Install dependencies.

```bash
pip install -r requirements.txt
```

3. Create a PostgreSQL database.

```sql
CREATE DATABASE smart_task_manager;
```

4. Copy the environment example and update values if needed.

```bash
copy .env.example .env
```

Default database URL:

```text
postgresql://postgres:postgres@localhost:5432/smart_task_manager
```

5. Run the app.

```bash
python run.py
```

6. Open the app.

```text
http://127.0.0.1:5000
```

The app creates tables automatically on startup. The SQL schema is also included at `database/schema.sql` for submission and manual database setup.

## REST API

All API endpoints require login.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Add a task |
| PUT | `/api/tasks/<id>` | Update a task |
| DELETE | `/api/tasks/<id>` | Delete a task |
| GET | `/api/analytics` | Get analytics summary |

Example task payload:

```json
{
  "title": "Finish assignment",
  "description": "Complete the internship project",
  "priority": "High",
  "status": "Pending"
}
```

Allowed priorities: `Low`, `Medium`, `High`.

Allowed statuses: `Pending`, `In Progress`, `Completed`.

## Submission Checklist

- GitHub repository link
- `database/schema.sql`
- `README.md` setup steps
- 2-3 minute demo video showing registration, login, task CRUD, analytics, and live updates
