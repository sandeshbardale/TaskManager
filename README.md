# Task Tracker — Full-Stack Application

A full-stack Task Tracker built with **React + Vite** (`Frontend/`), **FastAPI + SQLAlchemy 2.0 + Alembic** (`Backend/`), and **PostgreSQL 16**.

---

## Deployment Architecture

This project is designed to be deployed across three services:

| Layer | Platform | Root / Notes |
|-------|----------|--------------|
| **Frontend** | **Vercel** | Root Directory: `Frontend` (`vercel.json` handles SPA routing) |
| **Backend** | **Render** | Root Directory: `Backend` (FastAPI + Alembic + Uvicorn Web Service) |
| **Database** | **Supabase** | Managed PostgreSQL database connected to Render via `DATABASE_URL` |

---

## Project Structure

```text
.
├── Backend/                               # FastAPI + SQLAlchemy + Alembic + Pytest
│   ├── app/
│   │   ├── main.py                        # FastAPI factory, CORS, /health
│   │   ├── core/                          # Settings & JWT/Argon2 security
│   │   ├── db/                            # SQLAlchemy engine, Base, session
│   │   ├── models/                        # User, TaskList, Task
│   │   ├── schemas/                       # Pydantic v2 request/response schemas
│   │   ├── services/                      # Business logic layer
│   │   └── api/                           # Dependency injection & v1 endpoints
│   ├── alembic/                           # Database migrations
│   ├── tests/                             # Pytest suite (uses separate test DB)
│   ├── .env.example
│   └── requirements.txt
├── Frontend/                              # React + Vite + Tailwind v4 + shadcn/ui
│   ├── src/
│   ├── Dockerfile
│   ├── vercel.json
│   ├── .env.example
│   └── README.md
├── Task_Tracker_Phase1.postman_collection.json
└── README.md
```

---

## Prerequisites

- **Python** `3.12+`
- **Node.js** `20+` or `22+` and **npm**
- **PostgreSQL 16** (either via **Docker Desktop** or a local PostgreSQL server)

---

## Local Setup & Running Everything

### 1. Set Up and Run the Database (PostgreSQL 16)

Start PostgreSQL 16 in Docker with a development database (`taskdb`) and a separate test database (`taskdb_test`):

```powershell
docker run -d `
  --name task-tracker-pg16 `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=taskdb `
  -p 5432:5432 `
  postgres:16-alpine
```

Create the separate test database for `pytest`:

```powershell
docker exec task-tracker-pg16 psql -U postgres -c "CREATE DATABASE taskdb_test;"
```

*(If using a local PostgreSQL installation instead of Docker, create the `taskdb` and `taskdb_test` databases and update `DATABASE_URL` / `TEST_DATABASE_URL` in `Backend/.env`.)*

---

### 2. Set Up and Run the Backend (FastAPI)

```powershell
cd Backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Create environment file
Copy-Item .env.example .env
```

Update `Backend/.env` with your database URLs, secret key, and frontend origin:

```env
PROJECT_NAME="Task Tracker API"
DATABASE_URL="postgresql://postgres:password@localhost:5432/taskdb"
TEST_DATABASE_URL="postgresql://postgres:password@localhost:5432/taskdb_test"
SECRET_KEY="replace-with-a-long-random-secret-key"
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS="http://localhost:3000,http://localhost:5173"
```

Run Alembic migrations and start the API server:

```powershell
alembic upgrade head
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Backend API: `http://localhost:8000`
- Interactive Swagger Docs: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

Run backend tests (uses `TEST_DATABASE_URL`, isolated per test):

```powershell
pytest -v
```

---

### 3. Set Up and Run the Frontend (React + Vite)

Open a new terminal:

```powershell
cd Frontend
npm install
Copy-Item .env.example .env
```

Ensure `Frontend/.env` points to the running backend:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Start the development server:

```powershell
npm run dev
```

- Frontend App: `http://localhost:5173`

Lint and build for production:

```powershell
npm run lint
npm run build
```

---

## Database Schema (ER Diagram)

```mermaid
erDiagram
    users ||--o{ task_lists : owns
    users ||--o{ tasks : owns
    task_lists ||--o{ tasks : contains

    users {
        int id PK
        string email UK
        string hashed_password
        datetime created_at
    }

    task_lists {
        int id PK
        string name
        int user_id FK
        datetime created_at
    }

    tasks {
        int id PK
        string title
        boolean is_done
        int list_id FK
        int user_id FK
        datetime created_at
        datetime updated_at
        datetime completed_at
    }
```

---

## API Overview

You can also import [Task_Tracker_Phase1.postman_collection.json](Task_Tracker_Phase1.postman_collection.json) directly into Postman.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/health` | No | API and database health check |
| `POST` | `/api/v1/auth/signup` | No | Register user (`email`, `password` min 8 chars) |
| `POST` | `/api/v1/auth/login` | No | OAuth2 form login (`username` = email) -> JWT bearer token |
| `GET` | `/api/v1/auth/me` | Yes | Return current authenticated user |
| `POST` | `/api/v1/lists` | Yes | Create a task list |
| `GET` | `/api/v1/lists` | Yes | List all owned task lists with `task_count` |
| `GET` | `/api/v1/lists/{list_id}` | Yes | Get one owned task list |
| `DELETE` | `/api/v1/lists/{list_id}` | Yes | Delete list and cascade-delete its tasks |
| `POST` | `/api/v1/tasks` | Yes | Create a task in an owned list |
| `GET` | `/api/v1/tasks` | Yes | Get owned tasks (optional `?list_id=`) |
| `PATCH` | `/api/v1/tasks/{task_id}` | Yes | Update task (`is_done`, sets/clears `completed_at`) |
| `DELETE` | `/api/v1/tasks/{task_id}` | Yes | Delete an owned task |

---

## Production Deployment Guide (Vercel + Render + Supabase)

### 1. Database on Supabase
1. Create a new project in [Supabase](https://supabase.com/).
2. Open **Project Settings → Database → Connection string** and copy the PostgreSQL URI (for Render/IPv4 compatibility, the **Session pooler** URI on port `5432` or `6543` is recommended, with `?sslmode=require`).
   - Example:
     `postgresql://postgres.<project-ref>:<db-password>@aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require`

### 2. Backend on Render
1. Create a new **Web Service** on [Render](https://render.com/) connected to this repository.
2. Set **Root Directory** to `Backend`.
3. Set **Runtime** to `Python 3`.
4. **Build Command:**
   ```bash
   pip install -r requirements.txt
   ```
5. **Start Command** (runs Alembic migrations against Supabase before starting Uvicorn):
   ```bash
   alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
6. Add **Environment Variables** on Render:
   - `PROJECT_NAME`: `Task Tracker API`
   - `DATABASE_URL`: Your Supabase PostgreSQL connection string (with `?sslmode=require`)
   - `SECRET_KEY`: A strong random secret (`openssl rand -hex 32`)
   - `ACCESS_TOKEN_EXPIRE_MINUTES`: `30`
   - `CORS_ORIGINS`: Your Vercel frontend URL (e.g. `https://your-app.vercel.app`)

### 3. Frontend on Vercel
1. Import this repository into [Vercel](https://vercel.com/).
2. Set **Root Directory** to `Frontend` (Framework Preset: **Vite**).
3. Add **Environment Variable** on Vercel:
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com/api/v1`
4. Deploy — `Frontend/vercel.json` automatically configures SPA routing for React Router paths (`/login`, `/signup`, `/dashboard`).
5. Copy your live Vercel URL and confirm it is listed in Render's `CORS_ORIGINS` environment variable.
