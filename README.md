# DevTrack Frontend

A responsive project and task management application built with React 19, Vite, Tailwind CSS v4, React Router, TanStack Query, Zustand, Axios, React Hook Form, and Zod.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+
- DevTrack Spring Boot backend running locally (default: `http://localhost:8080`)

## Run locally

Use Node.js 20.19+ or 22.12+ and npm 10+. The repository intentionally excludes `.env` and `node_modules`.

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` requests to `VITE_BACKEND_PROXY_TARGET` (default `http://localhost:8080`), avoiding browser CORS restrictions during local development.

```bash
npm run lint
npm run build
npm run preview
```

## Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_BASE_URL` | API base URL for Axios | empty (same-origin `/api`) |
| `VITE_BACKEND_PROXY_TARGET` | Vite development proxy target | `http://localhost:8080` |

Only public configuration belongs in `VITE_` variables. Never place database credentials, JWT signing secrets, or other server secrets in the frontend. Values prefixed with `VITE_` are bundled into browser code.

For production, set `VITE_API_BASE_URL` to the public API origin only (for example, `https://api.example.com`; do not append `/api`) and configure the backend to allow the deployed frontend origin through CORS.

## Application routes

| Route | Access | Description |
|---|---|---|
| `/login` | Public | Sign in |
| `/register` | Public | Create a developer account |
| `/dashboard` | Protected | Project and task summary aggregated from API responses |
| `/projects` | Protected | Projects visible to the current user; create where permitted |
| `/projects/:projectId` | Protected | Project overview, member list, and project tasks |
| `/tasks` | Protected | Filterable Kanban board |
| `/tasks/:taskId` | Protected | Task details, status, comments, activity, edit form |
| `/bugs` | Protected | Bug list scoped to a selected project; report/update status |
| `/notifications` | Protected | Notifications and mark-as-read actions |
| `/profile` | Protected | Account metadata available to the frontend session |

## Backend API mapping

The frontend uses the current `devtrack_backend` controller and DTO contracts.

### Authentication

- `POST /api/auth/register` — `{ name, email, password }`; returns a `UserResponseDto`.
- `POST /api/auth/login` — `{ email, password }`; returns `{ accessToken, tokenType, expiresIn }`.

The bearer token is attached automatically to protected API requests. The current backend JWT contains the email as its subject but does not include user ID or role claims. There is also no current-user (`/me`), token-refresh, or logout endpoint. To avoid persisting a bearer token in browser storage, this frontend keeps the token in memory; a full page refresh therefore requires signing in again. Client-side sign-out clears the in-memory session. Backend authorization remains authoritative.

Registration returns the user's ID and role, so these are available for the newly registered session. For an existing account login, fields not present in the token are shown as unavailable rather than guessed. When the role is unknown, management actions may be offered and the backend decides whether the operation is allowed; `401` and `403` responses are surfaced as recoverable UI errors.

### Projects and members

- `GET /api/projects`
- `GET /api/project/{projectId}`
- `POST /api/projects` — `{ name, description, startDate, endDate }`
- `PUT /api/project/{projectId}`
- `DELETE /api/project/{projectId}`
- `GET /api/projects/{projectId}/members`
- `POST /api/projects/{projectId}/members/{userId}`
- `DELETE /api/projects/{projectId}/members/{userId}`

Project request dates use `dd-MM-yyyy`. Project response dates are rendered from the serialized response values.

### Tasks, comments, and activity

- `GET /api/tasks` — query parameters: `projectId`, `status`, `priority`, `assigneeId`, `title`, `page`, `size`, `sortBy`, `direction`; response is Spring `Page<TaskResponseDto>`.
- `POST /api/projects/{projectId}/tasks` — `{ title, description, priority, dueDate, assignedUserId }`.
- `GET /api/tasks/{taskId}`
- `PUT /api/tasks/{taskId}` — `{ title, description, status, priority, dueDate, assignedUserId }`.
- `PATCH /api/tasks/{taskId}/status?status=...`
- `PATCH /api/tasks/{taskId}/assignee/{userId}`
- `DELETE /api/tasks/{taskId}`
- `GET /api/tasks/{taskId}/comments`, `POST /api/tasks/{taskId}/comments` — `{ content }`.
- `GET /api/tasks/{taskId}/activity`.

Task request dates use `dd-MM-yyyy`. The backend status enum is `TODO`, `IN_PROGRESS`, `IN_REVIEW`, and `DONE`; the UI labels `DONE` as **Completed**.

### Bugs and notifications

- `GET /api/projects/{projectId}/bugs` — bugs are listed per selected project; the backend does not currently expose a global bug-list endpoint.
- `POST /api/projects/{projectId}/bugs` — `{ title, description, severity }`.
- `GET /api/bugs/{bugId}`.
- `PATCH /api/bugs/{bugId}/assignee` — `{ assignedToUserId }`.
- `PATCH /api/bugs/{bugId}/status` — `{ status }`.
- `GET /api/notifications`.
- `PATCH /api/notifications/{notificationId}/read`.

## State and security decisions

- TanStack Query owns server data and cache invalidation.
- Zustand stores only the current in-memory authentication session.
- React Hook Form and Zod validate form input for usability; backend validation remains authoritative.
- Axios centralizes request configuration, bearer-token attachment, and safe error messages.
- No passwords or tokens are logged or stored in `localStorage`/`sessionStorage`.
- Protected routes improve navigation UX only; all resource access must still be validated by the backend.

## Folder structure

```text
src/
├── app/                 # App composition, providers, router
├── components/          # Shared UI and application layout
├── constants/           # Navigation and enum display options
├── features/
│   ├── auth/             # Login, registration, auth API
│   ├── dashboard/        # Workspace summary
│   ├── projects/         # Project list/details/API
│   ├── tasks/            # Board, task details, comments/activity/API
│   ├── bugs/             # Project-scoped bug tracking/API
│   ├── notifications/    # Notification inbox/API
│   └── profile/          # Session profile view
├── hooks/                # Shared hooks
├── services/             # Axios client and QueryClient
├── store/                # In-memory auth store
└── utils/                # Formatters and role helpers
```

## Current backend limitations surfaced in the UI

1. Login currently returns a JWT whose only application claim is the email subject. A `/api/auth/me` endpoint or role/user claims would enable complete role-specific navigation and profile details after login.
2. There is no refresh or server-side logout endpoint. The current safe client-only behavior keeps the access token in memory, so reload requires re-authentication.
3. There is no user search/list endpoint. Project member lists can be viewed, but this frontend does not invent a user picker or attempt to add arbitrary users.
4. Bugs can only be listed by project, so the Bugs page asks the user to choose a project.
