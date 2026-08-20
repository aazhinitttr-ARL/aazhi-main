// The frontend and FastAPI backend are deployed together on Vercel
// (vercel.json rewrites /api/* to the Python function), so in production we
// always call the API on the SAME origin the app is served from. Using a
// relative base avoids cross-origin/CORS failures when the site is opened on a
// deployment-specific *.vercel.app URL or a custom domain instead of the
// primary domain. In local dev we talk to the separate FastAPI dev server.
const API_BASE_URL = import.meta.env.DEV
  ? import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
  : "";

export function getAuthToken(): string | null {
  return localStorage.getItem("auth_token");
}

export function setAuthToken(token: string): void {
  localStorage.setItem("auth_token", token);
}

export function clearAuthToken(): void {
  localStorage.removeItem("auth_token");
}

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: "super_admin" | "editor" | "viewer";
  status: "active" | "inactive";
  auth_user_id?: string;
  created_at?: string;
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null }> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      return { data: null, error: errorBody.detail || errorBody.message || `HTTP ${response.status}` };
    }

    const data = await response.json();
    return { data, error: null };
  } catch (err: any) {
    console.warn(`API call failed for ${path}:`, err.message);
    return { data: null, error: err.message || "Network error" };
  }
}

export async function apiUpload<T = any>(
  path: string,
  formData: FormData
): Promise<{ data: T | null; error: string | null }> {
  const token = getAuthToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      return { data: null, error: errorBody.detail || errorBody.message || `HTTP ${response.status}` };
    }

    const data = await response.json();
    return { data, error: null };
  } catch (err: any) {
    console.warn(`API upload failed for ${path}:`, err.message);
    return { data: null, error: err.message || "Network error" };
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data } = await apiFetch<AuthUser>("/api/auth/me");
  return data;
}
