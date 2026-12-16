# Defects & Solutions Report

Tested on `http://localhost:5173/` (Home, Research & Facilities, Publications, Awards & Recognitions, People, Gallery, Contact, `/admin`, and `/login`).

---

## 1. Backend API Unreachable (`net::ERR_CONNECTION_REFUSED`)
- **Severity:** High
- **Observed Behavior:**
  - On initial load, `startBackendHydration()` fires 30+ requests to `http://localhost:8000/api/settings`, `/api/records`, and `/api/datasets/*`, all failing with `net::ERR_CONNECTION_REFUSED` and logging `API call failed for /api/...: Failed to fetch`.
  - The frontend falls back to local seed data, so public pages still render, but `/admin` and `/login` cannot authenticate or persist changes.
- **Root Cause:**
  - The Vite dev server (`npm run dev`) only starts the frontend on port `5173`; the FastAPI backend (`api/index.py`) is not started automatically.
- **Solution:**
  1. Create `api/.env` from `api/.env.example` with valid `DATABASE_URL`, `SECRET_KEY`, and `CORS_ORIGINS=http://localhost:5173`.
  2. Start the FastAPI server from `api/`:
     ```bash
     uvicorn index:app --reload --port 8000
     ```
  3. Optionally add a root `dev:all` script using `concurrently` in `package.json` to launch both Vite and Uvicorn together.

---

## 2. Unhandled Promise Rejection on Login (`Uncaught (in promise) TypeError: Failed to fetch`)
- **Severity:** Medium
- **Observed Behavior:**
  - Navigating to `/admin` redirects to `/login?redirect=%2Fadmin`.
  - Submitting the login form when the backend is offline throws `Uncaught (in promise) TypeError: Failed to fetch` in the console.
- **Root Cause:**
  - The login submit handler in `src/routes/login.tsx` does not catch network-level rejections or surface a user-friendly offline/server-unreachable message.
- **Solution:**
  - Wrap the login API call in `try/catch` in `src/routes/login.tsx`, check for `{ data, error }` from `apiFetch()`, and display a clear inline alert or `sonner` toast (e.g., *"Cannot connect to the authentication server. Please ensure the backend is running."*).

---

## 3. Missing Favicon (`404 Not Found`)
- **Severity:** Low
- **Observed Behavior:**
  - `http://localhost:5173/favicon.ico` returns `404 (Not Found)` in the browser network/console log.
- **Root Cause:**
  - No `favicon.ico` file exists in `public/`.
- **Solution:**
  - Add a `favicon.ico` (or `.svg`/`.png` icon) to `public/` and link it in `index.html`:
    ```html
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    ```

---

## 4. Page Title Mismatch (`"Sakthivelmurugan"`)
- **Severity:** Low
- **Observed Behavior:**
  - The browser tab title on `/` renders as `"Sakthivelmurugan"` instead of `"Aazhi Research Laboratory (ARL) | NITTTR Chennai"`.
- **Root Cause:**
  - `index.html` defines a static `<title>` that is not overridden at runtime if `<HeadContent />` is not mounted in `__root.tsx` or if `index.html` has an outdated title.
- **Solution:**
  - Update `<title>` in `index.html` to `Aazhi Research Laboratory (ARL) | NITTTR Chennai` and verify `<HeadContent />` is included in `src/routes/__root.tsx`.
