const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    // Clear token and trigger re-login
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      window.location.href = "/login";
    }
    throw new ApiError(401, "Unauthorized – please log in again");
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body?.detail ?? detail;
    } catch {
      // ignore
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Types (mirroring backend schemas) ─────────────────────────────────────

export interface EducationItem {
  degree: string;
  university: string;
  graduation_year: string;
}

export interface PastCompanyItem {
  name: string;
  role: string;
  duration: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  summary: string | null;
  education: EducationItem[];
  skill_set: string[];
  past_companies: PastCompanyItem[];
  original_filename: string;
  screening_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

// ── Auth ──────────────────────────────────────────────────────────────────

export async function login(username: string, password: string): Promise<TokenResponse> {
  return request<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

// ── Candidates ────────────────────────────────────────────────────────────

export async function listCandidates(
  token: string,
  search?: string
): Promise<Candidate[]> {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return request<Candidate[]>(`/candidates${qs}`, {}, token);
}

export async function getCandidate(token: string, id: string): Promise<Candidate> {
  return request<Candidate>(`/candidates/${id}`, {}, token);
}

export async function updateNotes(
  token: string,
  id: string,
  notes: string
): Promise<Candidate> {
  return request<Candidate>(
    `/candidates/${id}/notes`,
    {
      method: "PATCH",
      body: JSON.stringify({ screening_notes: notes }),
    },
    token
  );
}

export async function deleteCandidate(token: string, id: string): Promise<void> {
  return request<void>(`/candidates/${id}`, { method: "DELETE" }, token);
}

export async function uploadResume(token: string, file: File): Promise<Candidate> {
  const form = new FormData();
  form.append("file", file);

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  const res = await fetch(`${API_BASE}/candidates/upload`, {
    method: "POST",
    headers,
    body: form,
  });

  if (res.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      window.location.href = "/login";
    }
    throw new ApiError(401, "Unauthorized");
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body?.detail ?? detail;
    } catch {
      // ignore
    }
    throw new ApiError(res.status, detail);
  }

  return res.json();
}
