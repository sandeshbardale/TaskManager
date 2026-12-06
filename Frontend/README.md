# Task Tracker Frontend

React + Vite frontend for the Task Tracker application, built with Tailwind CSS v4, `shadcn/ui`, React Query, React Hook Form + Zod, and Axios.

![Screenshot](docs/screenshot.png)

Live link: _Add deployed URL here (e.g. `https://your-task-tracker.vercel.app`)_

---

## Tech Stack

- **Framework:** React 19 + Vite (JavaScript `.jsx`)
- **Styling & UI:** Tailwind CSS v4 (semantic tokens, light & dark mode) + `shadcn/ui` (`@base-ui/react`) + `lucide-react`
- **Routing:** `react-router-dom`
- **Data Fetching & Caching:** `@tanstack/react-query` + `axios`
- **Forms & Validation:** `react-hook-form` + `zod` + `@hookform/resolvers`
- **Notifications:** `sonner`
- **Linting:** `oxlint`

---

## Prerequisites

- **Node.js** `20+` or `22+` (verified on Node `v22.15.0`) and **npm**
- Running **Task Tracker Backend** at `http://localhost:8000`

---

## Local Setup

```bash
cd Frontend
npm install
```

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

`.env.example`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Run the development server (default port `5173`):

```bash
npm run dev
```

Lint and build for production:

```bash
npm run lint
npm run build
```

---

## Connecting to the Backend (CORS)

The frontend reads `VITE_API_URL` (default `http://localhost:8000/api/v1`).

> **Important CORS Note:** Because Vite runs at `http://localhost:5173`, the FastAPI backend must include `http://localhost:5173` in its `CORS_ORIGINS` environment variable (for example: `CORS_ORIGINS="http://localhost:3000,http://localhost:5173"` in `Backend/.env`). Restart the backend after updating `.env`.

---

## Folder Structure

```text
src/
├── main.jsx                 # QueryClientProvider, BrowserRouter, AuthProvider, Toaster
├── App.jsx                  # Route definitions & ProtectedRoute guards
├── index.css                # Tailwind v4 imports & semantic light/dark CSS variables
├── lib/utils.js             # cn() class merging helper
├── api/
│   ├── client.js            # Axios instance, Bearer token & 401 redirect interceptors
│   ├── auth.js              # signup, login (form-urlencoded), getMe
│   ├── lists.js             # getLists, createList, deleteList
│   └── tasks.js             # getTasks (array/paginated normalizer), create, update, delete
├── context/AuthContext.jsx  # Session bootstrap, login, signup+auto-login, logout (clears cache)
├── hooks/
│   ├── useLists.js          # React Query list hooks + invalidations
│   ├── useTasks.js          # React Query task hooks + optimistic toggle rollback
│   └── useDebounce.js       # 300ms debounce hook for search input
├── pages/
│   ├── LoginPage.jsx
│   ├── SignupPage.jsx
│   ├── DashboardPage.jsx    # URL-synced list, filter, search, sort & pagination state
│   └── NotFoundPage.jsx
├── components/
│   ├── layout/              # ProtectedRoute, AppLayout, Header (mobile Sheet & theme toggle)
│   ├── ui/                  # shadcn/ui components + EmptyState.jsx
│   ├── auth/                # LoginForm, SignupForm (with password visibility toggle)
│   ├── lists/               # ListSidebar, ListItem, CreateListForm
│   └── tasks/               # TaskList, TaskItem, CreateTaskForm, TaskFilters,
│                            #   TaskSearch, TaskSort, Pagination
└── utils/
    ├── constants.js
    ├── validators.js
    └── getErrorMessage.js   # Parses FastAPI string/array validation & network errors
```

---

## Assumptions

- **Token storage:** The JWT access token is stored in `localStorage` under the `"token"` key for take-home simplicity (only the token is stored in `localStorage`). A production app would prefer `httpOnly` `Secure` cookies to mitigate XSS token theft.
- **URL state:** Selected list (`?list=`), status (`?status=`), search (`?search=`), sort (`?sort_by=` & `?order=`), and page (`?page=`) live in URL search parameters so browser refresh and back/forward navigation preserve state.
- **Phase 1 backend compatibility:** The currently running backend implements Phase 1 (`GET /tasks` returns a plain array and `PATCH /tasks/{id}` requires `is_done`). `src/api/tasks.js` normalizes both plain arrays (with a client-side filter/sort/pagination fallback) and Phase 2 paginated payloads (`{ items, total, page, page_size, pages }`) in one place. Partial updates for `title`, `due_date`, and `priority` require a Phase 2 backend and gracefully roll back with an error toast if rejected by a Phase 1 backend.
- **Dark mode preference:** Toggled via `.dark` on `<html>` (defaulting to `prefers-color-scheme`) in memory without writing extra keys to `localStorage`.

---

## Bonus Items Attempted

- Inline task title editing (double-click or row menu **Edit**, `Enter` saves, `Escape` cancels, `blur` saves, empty titles rejected)
- Status filter tabs (`All` / `Active` / `Completed`)
- Debounced (300ms) search input with clear button and `"No tasks match '...'"` empty state
- Priority (`LOW` / `MEDIUM` / `HIGH`) selector & semantic badges + Due date `Popover` + `Calendar` with accessible overdue state (color + `AlertTriangle` icon + `"Overdue"` text)
- Sorting (`Created` / `Due date` / `Priority` + `asc`/`desc` toggle)
- Pagination (`Previous` / `Next` + `"Page X of Y"`, `keepPreviousData`)
- Full URL search parameter synchronization for filters, search, sort, list, and page
- Multi-stage `Dockerfile` (Node build + Nginx static serving with SPA fallback)
- `vercel.json` SPA rewrite configuration

---

## Docker & Deployment

### Build & Run Frontend Container

```bash
cd Frontend
docker build --build-arg VITE_API_URL=http://localhost:8000/api/v1 -t task-tracker-frontend .
docker run -p 5173:80 task-tracker-frontend
```

### Optional `docker-compose.yml` Service Block (to add to backend compose)

```yaml
  # frontend:
  #   build:
  #     context: ../Frontend
  #     args:
  #       VITE_API_URL: http://localhost:8000/api/v1
  #   ports:
  #     - "5173:80"
  #   depends_on:
  #     - backend
```

### Production Deployment (Vercel + Render + Supabase)

- **Frontend (Vercel):**
  - Set the Root Directory to `Frontend`.
  - Configure the environment variable `VITE_API_URL` to your deployed Render backend URL (for example, `https://your-backend.onrender.com/api/v1`).
  - `vercel.json` handles client-side React Router paths via SPA rewrite to `/`.
- **Backend (Render) & Database (Supabase):**
  - Deploy `Backend/` as a Web Service on **Render**, connected to a managed PostgreSQL database on **Supabase** via `DATABASE_URL`.
  - Ensure your Render backend's `CORS_ORIGINS` includes your Vercel domain (e.g. `https://your-app.vercel.app`).
