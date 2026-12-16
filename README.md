# UWARL CMS — Academic & Research Portfolio Platform

A full-stack academic research lab & faculty portfolio website with a built-in Content Management System (CMS). Built with **React 19 + TypeScript + Vite + TanStack Router** on the frontend and **FastAPI + SQLAlchemy + PostgreSQL (Supabase)** on the backend, configured for seamless local development and single-origin deployment on **Vercel**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Installation](#installation)
- [Running Locally](#running-locally)
- [Available Scripts](#available-scripts)
- [API Overview](#api-overview)
- [Database Schema](#database-schema)
- [Deployment (Vercel)](#deployment-vercel)

---

## Tech Stack

### Frontend
- **Framework:** React 19, TypeScript 5.8, Vite 7
- **Routing & State:** `@tanstack/react-router`, `@tanstack/react-query`
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), Radix UI primitives, `lucide-react`, `sonner`
- **Utilities:** `zod` (validation), `jspdf` & `xlsx` (PDF/Excel export), `@supabase/supabase-js`

### Backend
- **Framework:** FastAPI (`api/index.py`), Uvicorn
- **ORM & Migrations:** SQLAlchemy 2.0, Alembic, `psycopg2-binary` (PostgreSQL / Supabase)
- **Authentication & Security:** JWT (`python-jose`, `PyJWT`), `passlib` + `bcrypt`, Google OAuth (`google-auth`), SMTP password reset
- **Validation & Config:** Pydantic v2 (`pydantic[email]`), `pydantic-settings`, `python-dotenv`

---

## Project Structure

```text
aazhi-main/
├── api/                        # FastAPI backend & Vercel Python serverless entrypoint
│   ├── index.py                # FastAPI app initialization, CORS, router registration, admin seeding
│   ├── app/
│   │   ├── config.py           # Pydantic settings & environment configuration
│   │   ├── database.py         # SQLAlchemy engine & session management
│   │   ├── dependencies.py     # Auth, password hashing, and role-based dependencies
│   │   ├── models/             # SQLAlchemy ORM models (users, records, datasets, assets, etc.)
│   │   ├── routers/            # API route handlers (/api/auth, /api/records, etc.)
│   │   └── schemas/            # Pydantic request/response schemas
│   ├── generate_schema.py      # Schema generation utility
│   ├── migrate_from_old_supabase.py # Data migration helper
│   ├── supabase_schema.sql     # PostgreSQL / Supabase schema DDL
│   └── .env.example            # Backend environment template
├── src/                        # React + TypeScript frontend
│   ├── main.tsx                # Application entry point
│   ├── router.tsx              # TanStack Router setup
│   ├── routeTree.gen.ts        # Auto-generated route tree
│   ├── components/             # Reusable UI components (header, hero, carousels, record lists, gallery)
│   ├── data/                   # Static/seed JSON data (records.json)
│   ├── lib/                    # API client, auth store, storage service, export helpers, hydration
│   └── routes/                 # File-based routes (public pages, admin dashboard, auth, legacy routes)
├── scripts/
│   └── merge_excel_data.py     # Utility script for merging Excel datasets
├── supabase/
│   └── config.toml             # Supabase local/project configuration
├── public/                     # Static public assets
├── package.json                # Node.js dependencies & scripts
├── requirements.txt            # Python dependencies
├── vite.config.ts              # Vite configuration (React, Tailwind v4, TanStack Router, tsconfigPaths)
├── vercel.json                 # Vercel deployment & /api/* rewrite rules
└── .env.example                # Frontend environment template
```

---

## Features

### Public Portfolio & Research Pages
- **Home (`/`)** — Overview of research focus, highlights, and lab identity.
- **Research (`/research`)** — Research areas, projects, and lab initiatives.
- **People (`/people`)** — Faculty, researchers, scholars, and alumni profiles.
- **Publications (`/publications`)** — Academic publications with filtering and export support.
- **Academic Activities (`/academic-activities`)** — Teaching, Board of Studies, and academic service.
- **Technical Training (`/technical-training`)** — Workshops, invited talks, and training programs.
- **Collaborations & Consultancy (`/collaborations-consultancy`)** — Industry and academic partnerships.
- **Awards (`/awards`)** — Honors, grants, and recognitions.
- **Gallery (`/gallery`)** — Showcase media gallery with modal image carousels.
- **Contact (`/contact`)** — Contact information and inquiries.
- **Record Details (`/record/$id`)** — Dynamic detail view for individual records.
- **Legacy Routes (`/legacy/*`)** — Backward-compatible routes (`bos`, `pg`, `research-supervision`, `talks`, `workshops`).

### Content Management System (CMS) & Auth
- **Admin Dashboard (`/admin`)** — Role-based (`super_admin`, `editor`, `viewer`) management for records, datasets, media assets, site settings, users, and audit logs.
- **Authentication (`/login`, `/reset-password`, `/access-denied`)** — Email/password login, Google OAuth support, and SMTP-backed password reset tokens.
- **Data Export** — Export records to PDF (`jspdf`) and Excel (`xlsx`).

---

## Prerequisites

- **Node.js** (v18+ recommended; tested with v24.14.1) & **npm**
- **Python** 3.12 (see `.python-version`) & **pip**
- **PostgreSQL** database (e.g., [Supabase](https://supabase.com/))

---

## Environment Configuration

### 1. Frontend (`.env`)
Copy `.env.example` to `.env` in the project root:

```env
VITE_API_BASE_URL=http://localhost:8000

# Supabase configuration
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

### 2. Backend (`api/.env`)
Copy `api/.env.example` to `api/.env` and configure your database, JWT secret, Supabase Storage, CORS, and optional SMTP/Google OAuth settings:

```env
DATABASE_URL=postgresql+psycopg2://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres
SECRET_KEY=change-me-to-a-random-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
UPLOAD_DIR=uploads

# Supabase Storage
SUPABASE_URL=https://[PROJECT_REF].supabase.co
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_BUCKET=assets

CORS_ORIGINS=http://localhost:5173
FRONTEND_URL=http://localhost:5173/

# Optional SMTP & Google OAuth
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=noreply@example.com
GOOGLE_CLIENT_ID=
```

---

## Installation

Install both frontend and backend dependencies:

```bash
# Install Node.js dependencies
npm install

# Install Python dependencies
pip install -r requirements.txt
```

---

## Running Locally

Start the FastAPI backend and Vite frontend in separate terminals:

**Terminal 1 — Backend (FastAPI):**
```bash
uvicorn api.index:app --reload --port 8000
```
- API root: `http://localhost:8000`
- Interactive Swagger docs: `http://localhost:8000/docs`
- On first startup, if no `super_admin` exists, a default admin account is seeded automatically (`adminaazhi@gmail.com` / `adminaazhi123`). **Change this password immediately in production.**

**Terminal 2 — Frontend (Vite):**
```bash
npm run dev
```
- App URL: `http://localhost:5173`

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run build:dev` | Build bundle in development mode |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint across the project |
| `npm run format` | Format codebase with Prettier |

---

## API Overview

All backend endpoints are mounted under `/api/*`:

| Router | Prefix | Purpose |
| :--- | :--- | :--- |
| `auth` | `/api/auth` | Login, Google OAuth, password reset, current user |
| `users` | `/api/users` | User & role management (`super_admin`, `editor`, `viewer`) |
| `records` | `/api/records` | CRUD operations for portfolio/research records |
| `datasets` | `/api/datasets` | Dataset management |
| `assets` | `/api/assets` | Media/file upload & Supabase Storage integration |
| `settings` | `/api/settings` | Site-wide configuration & metadata |
| `audit_logs` | `/api/audit-logs` | Activity & change audit trail |

---

## Database Schema

SQLAlchemy models in `api/app/models/` map to the following tables (also defined in `api/supabase_schema.sql`):

- `users` — User accounts, roles, and status
- `records` — Core CMS content records
- `datasets` — Structured dataset entries
- `assets` — Uploaded media/document metadata
- `site_settings` — Global site configuration
- `audit_logs` — Admin action history
- `password_reset_tokens` — Time-limited password reset tokens

---

## Deployment (Vercel)

The repository is configured for **Vercel** via `vercel.json`:
- `/api/(.*)` requests are routed to the Python serverless function at `api/index.py`.
- All other routes (`/(.*)`) rewrite to `/index.html` for client-side routing.
- In production, the frontend automatically uses same-origin relative `/api/*` calls (see `src/lib/api.ts`), avoiding cross-origin CORS issues.
