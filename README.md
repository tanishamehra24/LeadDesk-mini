# Lead Capture Tool

A small full-stack lead-capture product built for the Digital Heroes training task. Public visitors submit an inquiry through a landing page form; an admin can log in separately to view, search, and manage those leads.

## Live links

- Landing page: `[https://lead-desk-mini-iota.vercel.app/]`
- Admin panel: `[https://lead-desk-mini-iota.vercel.app/admin]`
- Admin login: `[https://lead-desk-mini-iota.vercel.app/login]`

## Tech stack

- **Frontend**: React (Vite), React Router, Tailwind CSS
- **Backend**: Node.js, Express
- **Database**: PostgreSQL
- **Auth**: JWT, stored client-side and attached via an axios interceptor

## Features

**Public**
- Landing page with a lead form: name, email, budget range, message
- Client-side validation on required fields and email format
- Server-side validation on the same fields before insert

**Admin**
- JWT-protected login at `/login`
- Leads list at `/admin` with:
  - Search by name or email (debounced, server-side)
  - Filter by status: New, Contacted, Closed
  - Status updates via a dropdown, persisted immediately
- Protected route redirects to login if no valid token is present

## Project structure

```
/Frontend          React frontend
  /src/pages     Landing, AdminLogin, AdminDashboard
  /src/components  ProtectedRoute, Footer
  /src/api.js    Axios instance + API calls

/server          Express backend
  /routes        client.routes.js, auth.routes.js
  /DB/db.js           Postgres connection/pool
```

## Running locally

**Backend**
```bash
cd server
npm install
# add a .env with DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD_HASH (or your own auth setup)
npm run dev
```

**Frontend**
```bash
cd client
npm install
npm run dev
```

The frontend expects the API at `http://localhost:5000/api` (see `src/api.js`)

## Database schema

```sql
CREATE TABLE leads (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  budget_range TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Closed')),
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Use of AI

I used Claude (Anthropic) as a coding assistant throughout this project — for debugging (e.g. tracking down a React "objects are not valid as a child" error), structuring the auth flow (JWT storage, protected routes, axios interceptors), and reviewing backend routes for correctness and security (parameterized queries, status validation, auth checks). I wrote and understood the code myself, made the architectural decisions, and used AI the way I'd use a senior dev pairing with me: to explain tradeoffs, catch bugs, and speed up boilerplate, not to generate the project unreviewed.

## Notes

- No token refresh flow yet — tokens are stored in `localStorage` and expired tokens trigger an auto-logout via a response interceptor on 401s.
- Admin URL is intentionally not linked from the public landing page.
