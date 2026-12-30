# Project Camp Frontend

React + Vite frontend for the Project Camp backend: projects, team members, tasks with subtasks and file attachments, and project notes, with role-based access.

## Stack

| Area | Choice |
| --- | --- |
| Build | Vite, React 18, JavaScript |
| Styling | Tailwind CSS 3 (custom spruce and lantern theme, Bricolage Grotesque and Source Sans 3) |
| Routing | React Router 6 (lazy-loaded pages, protected and guest routes) |
| Server data | TanStack Query (caching, loading and error states) |
| Auth state | Zustand |
| Forms | React Hook Form + Zod |
| HTTP | Axios with one central client and automatic token refresh |
| UI extras | Lucide icons, react-hot-toast |

## Setup

Requirements: Node 18 or newer, and the backend running (default `http://localhost:8000`).

```bash
npm install
cp .env.example .env     # optional, the defaults work for local development
npm run dev              # http://localhost:5173
```

Other scripts: `npm run build` (production build into `dist/`) and `npm run preview`.

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | API base. Keep it relative in development. | `/api/v1` |
| `VITE_ASSET_BASE_URL` | Prefix for uploaded files (`/images/...`). Empty in development. | empty |
| `VITE_PROXY_TARGET` | Where the dev server proxies `/api` and `/images`. | `http://localhost:8000` |

In development, Vite proxies `/api` and `/images` to the backend, so the browser only talks to `localhost:5173`. That means no CORS setup, and cookies work. The dev proxy also removes the `Secure` flag from cookies so login works over plain `http`. This happens in development only.

For production on different domains, set the full URLs (see `.env.example`). The backend must then allow your frontend origin with credentials, and set its cookies with `SameSite=None; Secure`.

## How authentication works

- The backend keeps the access and refresh tokens in httpOnly cookies. The frontend never reads or stores tokens, and sends requests with `withCredentials`.
- On start, `GET /auth/current-user` decides whether the person is logged in.
- When a request returns 401, the client calls `POST /auth/refresh-token` once (parallel failures share that one call) and retries the original request. If the refresh fails, local state is cleared and the person is sent to the login page with a "session expired" message.
- Email verification uses a six-digit code entered at `/verify-email?email=<email>`.
  Password reset links use `http://localhost:5173/reset-password/<token>`.

## Roles in the interface

The role comes from the project the person is viewing. The backend enforces every rule, and the interface hides controls the person cannot use.

| Action | Admin | Project admin | Member |
| --- | --- | --- | --- |
| Edit or delete project, manage members | Yes | No | No |
| Create, edit, delete tasks and subtasks | Yes | Yes | No |
| Tick subtasks complete | Yes | Yes | Yes |
| Create, edit, delete notes | Yes | No | No |
| View projects, tasks, notes | Yes | Yes | Yes |

## Feature to endpoint map

| Feature | Endpoints used |
| --- | --- |
| Register, log in, log out | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` |
| Session | `GET /auth/current-user`, `POST /auth/refresh-token` |
| Email verification | `POST /auth/verify-email` (`{ email, otp }`), `POST /auth/resend-email-verification` (`{ email }`) |
| Forgot and reset password | `POST /auth/forgot-password`, `POST /auth/reset-password/:token` |
| Change password | `POST /auth/change-password` |
| Projects | `GET/POST /projects`, `GET/PUT/DELETE /projects/:id` |
| Members | `GET/POST /projects/:id/members`, `PUT/DELETE /projects/:id/members/:userId` |
| Tasks | `GET/POST /tasks/:projectId` (supports `?status=`), `GET/PUT/DELETE /tasks/:projectId/t/:taskId` |
| Subtasks | `POST /tasks/:projectId/t/:taskId/subtasks`, `PUT/DELETE /tasks/:projectId/st/:subTaskId` |
| Notes | `GET/POST /notes/:projectId`, `GET/PUT/DELETE /notes/:projectId/n/:noteId` |
| API status (sidebar) | `GET /healthcheck` |

Task create and edit are sent as `multipart/form-data` so files can be attached.

## Not available in the backend (documented, not faked)

- **Profile editing and avatar upload.** There is no endpoint, so the profile page is read-only apart from changing the password.
- **Dashboard statistics.** There is no stats endpoint. The progress bar on each project is calculated from that project's real task list.
- **Server-side search, sorting and pagination.** The list endpoints return everything. Search and sorting run in the browser, and only the task status filter uses the backend (`?status=`). Add pagination to the backend before lists grow large.
- **Inviting people without an account.** Members must already be registered.
- **Removing a single attachment.** Files can be added to a task, but only removed by deleting the task.
- **"My tasks" across projects.** There is no endpoint for it.

## Folder structure

```
src/
  components/
    ui/          Button, Field (inputs), Modal, ConfirmDialog, Badge, Avatar, Feedback
    layout/      AppLayout, AuthLayout, Logo, ContourArt
    projects/    ProjectCard, ProjectFormModal, ProjectSettings, TaskProgress
    members/     MembersTab, AddMemberModal
    tasks/       TasksTab, TaskCard, TaskFormModal, SubtaskList, AttachmentList
    notes/       NotesTab, NoteFormModal
  pages/         One file per screen
  routes/        Route table and guards
  services/
    api/         Axios client, refresh and 401 handling
    endpoints/   One file per backend module
  hooks/         TanStack Query hooks, auth hooks, permissions
  store/         Auth store (Zustand)
  lib/           Query client, session handler
  validations/   Zod schemas
  constants/     Roles, statuses, file rules, query keys
  utils/         Error messages, formatting, file helpers
```

## Notes

- Client-side file checks mirror the backend: PNG, JPG, WEBP or PDF, at most 5 files per request, 5 MB each.
- Every mutation shows a toast on success or failure through one central handler (`src/lib/queryClient.js`). Forms also place backend validation errors under the matching fields.
- Registration and password rules in the forms require at least 8 characters.
