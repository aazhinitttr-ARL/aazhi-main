# Aazhi Research Laboratory (ARL) — Project Analysis

## 1. Overview
**Aazhi Research Laboratory (ARL) | NITTTR Chennai** (internally branded as **UWARL CMS** — Underwater Acoustics Research Laboratory Content Management System) is a full-stack web application and content management system built for showcasing academic research, publications, people, awards, collaborations, technical training, and media galleries, complete with an authenticated admin dashboard.

- **Frontend:** React 19 + TypeScript + Vite + TanStack Router (file-based routing) + TanStack React Query + Tailwind CSS v4 + Radix UI.
- **Backend:** FastAPI (Python) + SQLAlchemy 2.0 + PostgreSQL (with `psycopg2-binary` / Alembic) + JWT/Google OAuth authentication + Supabase Storage integration.
- **Deployment:** Configured for **Vercel** (`vercel.json`) where `/api/*` rewrites to the Python serverless entrypoint (`api/index.py`) and all other routes serve the SPA (`index.html`).

---

## 2. Tech Stack

### Frontend (`package.json`)
- **Framework & Routing:** `react` (`^19.2.0`), `react-dom`, `@tanstack/react-router` (`^1.168.25`), `@tanstack/router-plugin`, `@tanstack/react-query` (`^5.83.0`), `vite` (`^7.3.1`).
- **UI & Styling:** `tailwindcss` (`^4.2.1`), `@tailwindcss/vite`, `tw-animate-css`, `lucide-react`, `sonner` (toasts), `class-variance-authority`, `clsx`, `tailwind-merge`, and `@radix-ui/*` primitives (avatar, dialog, label, separator, slot, toggle, toggle-group, tooltip).
- **Data & Export:** `zod` (validation), `date-fns`, `jspdf` (PDF export), `xlsx` (Excel export), `@supabase/supabase-js`.

### Backend (`requirements.txt`)
- **API & Server:** `fastapi` (`0.115.12`), `uvicorn[standard]` (`0.34.2`), `python-multipart`.
- **Database & Migrations:** `sqlalchemy` (`2.0.41`), `psycopg2-binary` (`2.9.12`), `alembic` (`1.15.2`).
- **Auth & Security:** `python-jose[cryptography]`, `passlib`, `bcrypt`, `PyJWT`, `google-auth`.
- **Config & HTTP:** `pydantic[email]`, `pydantic-settings`, `python-dotenv`, `requests`.

---

## 3. Repository Structure

```text
aazhi-main/
├── api/                        # FastAPI backend (Vercel Python function + local dev)
│   ├── index.py                # FastAPI app entrypoint, CORS, router registration, admin seeding
│   ├── migrate_from_old_supabase.py
│   ├── generate_schema.py
│   ├── supabase_schema.sql
│   └── app/
│       ├── config.py           # Pydantic BaseSettings (.env loader)
│       ├── database.py         # SQLAlchemy engine & SessionLocal
│       ├── dependencies.py     # Auth & password hashing dependencies
│       ├── json_type.py        # Custom JSONText column type
│       ├── models/             # SQLAlchemy ORM models (User, Record, Dataset, Asset, AuditLog, PasswordReset, SiteSettings)
│       ├── routers/            # FastAPI routers (auth, users, records, datasets, assets, settings, audit_logs)
│       └── schemas/            # Pydantic request/response schemas
├── src/                        # React + TypeScript frontend
│   ├── main.tsx                # App bootstrap, RouterProvider, startBackendHydration()
│   ├── router.tsx              # TanStack Router setup
│   ├── routeTree.gen.ts        # Auto-generated route tree
│   ├── styles.css              # Global Tailwind CSS styles
│   ├── components/             # Reusable UI components (site-header, page-hero, record-list, carousels, gallery)
│   ├── data/                   # Static seed data (records.json)
│   ├── lib/                    # Core client logic (api.ts, hydrate.ts, admin-store.ts, storage-service.ts, export-helper.ts, etc.)
│   └── routes/                 # File-based TanStack Router pages
├── scripts/
│   └── merge_excel_data.py     # Utility script for merging Excel data
├── supabase/
│   └── config.toml             # Supabase local/project configuration
├── public/                     # Static public assets
├── package.json                # Frontend dependencies & scripts
├── requirements.txt            # Backend Python dependencies
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite configuration
└── vercel.json                 # Vercel SPA + /api/* rewrite rules
```

---

## 4. Backend Architecture (`api/`)

### Entrypoint (`api/index.py`)
- Adds `api/` to `sys.path` so `app.*` imports resolve identically locally and in Vercel's serverless runtime.
- Runs `Base.metadata.create_all(bind=engine)` on startup and calls `seed_admin()` to ensure a default `super_admin` user exists (`adminaazhi@gmail.com`) if none is present.
- Configures `CORSMiddleware` using `CORS_ORIGINS` from `Settings`.
- Mounts 7 routers:
  - `auth` (`/api/auth/...` — login, Google OAuth, password reset)
  - `users` (user management & roles: `super_admin`, `editor`, `viewer`)
  - `records` (CRUD for structured repository records)
  - `datasets` (key-value JSON datasets)
  - `assets` (media/file uploads, Supabase storage integration)
  - `settings` (site-wide CMS configuration)
  - `audit_logs` (activity tracking)

### Database Models (`api/app/models/`)
- **`User` (`users`):** `id` (UUID), `email` (unique), `hashed_password`, `full_name`, `role` (`super_admin` | `editor` | `viewer`), `status`, `auth_provider`, `profile_photo`, `created_at`.
- **`Record` (`records`):** `id` (UUID), `type` (indexed string), `data` (`JSONText` payload), `created_at`, `updated_at`.
- **`Dataset` (`datasets`):** `key` (primary key), `data` (`JSONText` dict/list), `updated_at`.
- **`Asset` (`assets`):** `id` (UUID), `url`, `file_type`, `file_name`, `alt_text`, `category`, `uploaded_at`.
- **`SiteSettings`, `AuditLog`, `PasswordReset`:** Supporting tables for CMS settings, audit trails, and password recovery.

---

## 5. Frontend Architecture (`src/`)

### Routing (`src/routes/`)
Uses **TanStack Router** file-based routing (`__root.tsx` as the app shell):
- **Public Pages:**
  - `/` (`index.tsx`): Home page for Aazhi Research Laboratory (ARL), NITTTR Chennai.
  - `/research` (`research.tsx`), `/publications` (`publications.tsx`), `/people` (`people.tsx`), `/awards` (`awards.tsx`), `/academic-activities` (`academic-activities.tsx`), `/collaborations-consultancy` (`collaborations-consultancy.tsx`), `/technical-training` (`technical-training.tsx`), `/gallery` (`gallery.tsx`), `/contact` (`contact.tsx`), `/record/$id` (`record.$id.tsx`).
  - `/legacy/*`: Legacy routes (`bos.tsx`, `pg.tsx`, `research-supervision.tsx`, `talks.tsx`, `workshops.tsx`).
- **Auth & Admin Pages:**
  - `/login` (`login.tsx`), `/reset-password` (`reset-password.tsx`), `/access-denied` (`access-denied.tsx`), `/admin` (`admin.tsx`).

### State, Hydration & API Client (`src/lib/`)
- **`api.ts`:** `apiFetch()` wrapper that automatically attaches the Bearer `auth_token` from `localStorage`. In `DEV` mode, it targets `VITE_API_BASE_URL` (default `http://localhost:8000`); in production, it uses relative same-origin paths (`""`) to work seamlessly with Vercel rewrites.
- **`hydrate.ts`:** `startBackendHydration()` runs on app startup (`main.tsx`) to sync backend data (settings, records, datasets, carousels, page text) into client caches and `localStorage` (`uwarl-db-settings`, `uwarl-repo-records-v3`, etc.).
- **`export-helper.ts`:** Client-side export utilities using `jspdf` and `xlsx`.

---

## 6. Local Development & Deployment

- **Frontend Dev:** `npm run dev` (starts Vite on `http://localhost:5173`).
- **Frontend Build:** `npm run build` (`vite build`).
- **Backend Dev:** Run FastAPI with Uvicorn from `api/` (e.g., `uvicorn index:app --reload --port 8000`) with `.env` configured for `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS`, and optional Supabase/SMTP/Google OAuth credentials.
- **Production (Vercel):** `vercel.json` serves the built Vite SPA and routes `/api/(.*)` to `/api/index.py`.
