# TaskForge 🚀
> Full-stack project management app with role-based access control

## Live Demo
- **App:** [Deploy to Railway for live URL]
- **Demo Admin:** admin@demo.com / admin123
- **Demo Member:** bob@demo.com / bob123

---

## Features

### Authentication
- JWT-based signup / login
- Persistent sessions via localStorage
- Auto-redirect on token expiry

### Role-Based Access Control
| Feature | Admin | Member |
|---|---|---|
| View all projects | ✅ | ❌ (own projects only) |
| Create projects | ✅ | ✅ |
| Delete any project | ✅ | ❌ (own only) |
| Manage team members | ✅ | ❌ |
| Change user roles | ✅ | ❌ |
| Create/edit tasks | ✅ | ✅ (in member projects) |
| Delete any task | ✅ | ❌ (own only) |

### Project Management
- Create projects with color themes & due dates
- Kanban board (To Do / In Progress / Done)
- List view with filters
- Add/remove team members per project
- Task progress tracker with % completion

### Task Tracking
- Create tasks with title, description, assignee, status, priority, due date
- Inline status updates (no page reload)
- Overdue detection and warnings
- Filter by status / priority / search
- Sort by newest, due date, or priority

### Dashboard
- Overall stats: projects, in-progress, completed, overdue
- Progress ring chart
- Recent tasks table
- Project progress bars

---

## Tech Stack

### Backend
- **Node.js + Express** — REST API
- **Sequelize ORM + SQLite** — Database (swap to PostgreSQL for production)
- **JWT** — Authentication
- **bcryptjs** — Password hashing
- **express-validator** — Input validation

### Frontend
- **React 18** + **Vite** — UI framework
- **React Router v6** — Client-side routing
- **Axios** — HTTP client
- **react-hot-toast** — Notifications
- **Pure CSS-in-JS** — Zero external UI library dependency

---

## Local Development

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Setup

```bash
git clone https://github.com/your-username/taskforge
cd taskforge

# Install all dependencies
npm run install:all

# Start backend (port 5000)
npm run dev:backend

# In another terminal — start frontend (port 3000)
npm run dev:frontend
```

Open http://localhost:3000

### Environment Variables

**backend/.env**
```
PORT=5000
JWT_SECRET=your_secret_key_here
NODE_ENV=development
DB_PATH=./data/taskforge.db
```

**frontend/.env**
```
VITE_API_URL=/api
```

---

## Deployment on Railway

### One-click Deploy

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
3. Select your repo
4. Add environment variables in Railway dashboard:
   - `JWT_SECRET` = (generate a random 64-char string)
   - `NODE_ENV` = `production`
   - `PORT` = `5000`
5. Railway auto-detects `railway.toml` and builds + deploys

### Manual Steps

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### After Deploy
- Set `VITE_API_URL` in frontend to your Railway URL (if deploying frontend separately)
- The seed script auto-runs on first start, creating demo accounts

---

## API Reference

### Auth
```
POST /api/auth/signup     { name, email, password }
POST /api/auth/login      { email, password }
GET  /api/auth/me         [Auth required]
```

### Projects
```
GET    /api/projects              List projects (filtered by role)
POST   /api/projects              Create project
GET    /api/projects/:id          Get project + stats
PUT    /api/projects/:id          Update project
DELETE /api/projects/:id          Delete project + tasks
POST   /api/projects/:id/members  Add member { userId }
DELETE /api/projects/:id/members/:userId  Remove member
```

### Tasks
```
GET    /api/tasks                       All tasks visible to user
GET    /api/tasks/project/:projectId    Tasks for a project
POST   /api/tasks/project/:projectId    Create task
PUT    /api/tasks/:id                   Update task
DELETE /api/tasks/:id                   Delete task
```

### Users (Admin only)
```
GET    /api/users              List all users
PUT    /api/users/:id/role     Change role { role: "admin"|"member" }
DELETE /api/users/:id          Remove user
GET    /api/users/stats        Dashboard stats
```

---

## Project Structure

```
taskforge/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js        Sequelize + SQLite setup
│   │   ├── controllers/
│   │   │   ├── authController.js  Signup, login, me
│   │   │   ├── projectController.js
│   │   │   ├── taskController.js
│   │   │   └── userController.js
│   │   ├── middleware/
│   │   │   └── auth.js            JWT verify + role guard
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Project.js
│   │   │   ├── ProjectMember.js   Junction table
│   │   │   ├── Task.js
│   │   │   └── index.js           Associations
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── projects.js
│   │   │   ├── tasks.js
│   │   │   └── users.js
│   │   ├── seed.js                Demo data seeder
│   │   └── server.js              Express app entry
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx        Navigation sidebar
│   │   │   └── UI.jsx             Design system components
│   │   ├── context/
│   │   │   └── AuthContext.jsx    Auth state + JWT management
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx       Login + Signup
│   │   │   ├── Dashboard.jsx      Stats + overview
│   │   │   ├── ProjectsPage.jsx   Projects list + create
│   │   │   ├── ProjectDetail.jsx  Kanban + list + team
│   │   │   ├── TasksPage.jsx      All tasks table
│   │   │   └── TeamPage.jsx       Admin user management
│   │   ├── utils/
│   │   │   └── api.js             Axios client + interceptors
│   │   ├── App.jsx                Routes + auth guard
│   │   ├── main.jsx               React entry point
│   │   └── index.css              Global styles + CSS vars
│   └── package.json
│
├── railway.toml                   Railway deployment config
├── nixpacks.toml                  Build pipeline config
├── package.json                   Root scripts
└── README.md
```

---

## Database Schema

```
Users         id, name, email, password(hashed), role, avatar, createdAt
Projects      id, name, description, color, dueDate, ownerId → Users
ProjectMember id, projectId → Projects, userId → Users, joinedAt
Tasks         id, title, description, status, priority, dueDate,
              projectId → Projects, assigneeId → Users, createdById → Users
```

---

## Security Notes
- Passwords hashed with bcrypt (salt rounds: 10)
- JWT expiry: 7 days
- All routes protected by `authenticate` middleware
- Role checks on every sensitive operation
- Input validation via `express-validator` on all POST/PUT routes
- CORS configured (set `FRONTEND_URL` in production)
