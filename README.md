# StudentHub — Full-Stack Student Management System

> **Internship Project:** Built as **Task 3** for the **Web Development Internship at [Devixo Solution](https://www.devixosolutions.online/)**.

A modern, role-based student management platform built with **React 19**, **Tailwind CSS v4**, **Express 5**, and **MongoDB**. Designed with an enterprise dashboard UI, light/dark/system theming, interactive analytics, URL-synced filtering & sorting, and secure JWT authentication.

**Repository:** [github.com/imtiazaly/Devixo_StudentHub](https://github.com/imtiazaly/Devixo_StudentHub)

![StudentHub Dashboard Preview](./client/public/images/dashboard1.PNG)

---

## Key Features

### Frontend
- **Analytics Dashboard:** Stat cards with percentage share, interactive **Recharts** Area Chart (7D / 30D / 90D registration trends), Donut Chart (status distribution), and recent registrations table.
- **Advanced Student Directory:** Debounced search, status filter chips (`All`, `Active`, `Inactive`, `Graduated`), server-side column sorting, URL-synced filters, configurable page sizes (`10 / 20 / 50`), and **CSV export**.
- **Student Profiles & Forms:** Grouped form sections, inline `onBlur` validation, unsaved-changes guard, profile-style details view, and confirmation modals for destructive actions.
- **Role-Based Access Control:** Admin-only create/edit/delete operations and a **Users & Permissions** console with search, role filtering, and role-change confirmation.
- **App Shell & UX:** Sticky collapsible sidebar, responsive mobile drawer, Light/Dark/System theme switcher (with FOUC prevention), stacked animated toasts, skeleton loaders, global Error Boundary, and 404 page.
- **Production Readiness:** Route-level code splitting (`React.lazy` + `Suspense`), Axios `401` auto-logout interceptor, and accessible keyboard/ARIA support.

### Backend
- **RESTful API (Express 5 + Mongoose):** Modular controllers, validators (`express-validator`), centralized error handling, and async wrappers.
- **Security:** JWT authentication, `bcryptjs` password hashing, `helmet`, `cors`, and `express-rate-limit`.
- **Database Aggregation:** MongoDB aggregation pipeline for daily registration time-series analytics and whitelisted dynamic sorting.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, Recharts, Lucide React, Date-fns, Axios |
| **Backend** | Node.js, Express 5, MongoDB, Mongoose 9, JWT, Bcryptjs, Express Validator, Helmet |

---

## Project Structure

```text
Devixo_StudentHub/
├── client/                 # React + Vite frontend
│   ├── public/             # Static assets & favicon
│   └── src/
│       ├── components/     # Layout, PageHeader, AuthLayout, ErrorBoundary, UI primitives
│       ├── context/        # AuthContext, ThemeContext, ToastContext
│       ├── lib/            # Utility helpers (cn)
│       ├── pages/          # Lazy-loaded route pages
│       └── services/       # Axios instance & API modules
└── server/                 # Express + MongoDB backend
    ├── config/             # Database connection
    ├── controllers/        # Auth, Student, and User controllers
    ├── middleware/         # Auth, error handler, validation
    ├── models/             # Mongoose schemas (User, Student)
    ├── routes/             # API route definitions
    └── validators/         # Request validation rules
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas connection string)

### 1. Clone the repository
```bash
git clone https://github.com/imtiazaly/Devixo_StudentHub.git
cd Devixo_StudentHub
```

### 2. Setup the Backend (`server`)
```bash
cd server
npm install
```

Create a `.env` file inside `server/` with your configuration (e.g. `PORT`, `MONGO_URI`, `JWT_SECRET`), then start the server:
```bash
# Optional: seed initial sample data
npm run seed

# Start development server
npm run dev
```

### 3. Setup the Frontend (`client`)
Open a new terminal in the project root:
```bash
cd client
npm install
```

Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```

Start the Vite dev server:
```bash
npm run dev
```

---

## Available Scripts

### Client (`client/`)
- `npm run dev` — Start Vite development server
- `npm run build` — Build optimized production bundle
- `npm run lint` — Run ESLint checks
- `npm run preview` — Preview production build locally

### Server (`server/`)
- `npm run dev` — Start Express server with Nodemon
- `npm start` — Start Express server in production mode
- `npm run seed` — Seed database with sample records

---

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Protected | Get current user profile |
| `GET` | `/api/students/stats` | Protected | Get student counts & recent registrations |
| `GET` | `/api/students/stats/registrations` | Protected | Get daily registration trends (`?days=7\|30\|90`) |
| `GET` | `/api/students` | Protected | List students (pagination, search, status, sorting) |
| `GET` | `/api/students/:id` | Protected | Get single student details |
| `POST` | `/api/students` | Admin | Create a new student |
| `PUT` | `/api/students/:id` | Admin | Update student details |
| `DELETE` | `/api/students/:id` | Admin | Delete a student |
| `GET` | `/api/users` | Admin | List all registered users |
| `PATCH` | `/api/users/:id/role` | Admin | Update user role (`user` / `admin`) |