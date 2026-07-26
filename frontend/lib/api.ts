"use client";

import { jobs, candidates, metrics, funnelData, applicationsByJob, monthlyHiring } from "./data";

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

export type AuthUser = {
  id: string;
  email: string;
  full_name: string;
  role: "super_admin" | "recruiter" | "hiring_manager" | "candidate";
  is_verified: boolean;
};

export type AuthResponse = {
  user: AuthUser;
  tokens: AuthTokens;
};

export type ApiJob = {
  id: string;
  title: string;
  department: string;
  location: string;
  employment_type: string;
  seniority: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  min_experience_years: number;
  status: string;
  required_skills: string[];
  ai_rubric: {
    must_have_skills: string[];
    nice_to_have_skills: string[];
    bonus_skills: string[];
    deal_breakers: string[];
  };
  applicants: number;
};

export type JobPayload = {
  title: string;
  department: string;
  location: string;
  employment_type: string;
  seniority: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  required_skills: string[];
  must_have_skills: string[];
  nice_to_have_skills: string[];
  bonus_skills: string[];
  deal_breakers: string[];
  min_experience_years: number;
  status: string;
};

export type ApiCandidate = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  location: string | null;
  headline: string | null;
  years_experience: number;
  skills: string[];
  education: Record<string, unknown>[];
  certifications: string[];
  projects: Record<string, unknown>[];
  languages: string[];
  profile_completion: number;
};

export type RankedCandidate = {
  application_id: string;
  candidate_id: string;
  candidate_name: string;
  headline: string | null;
  email: string;
  status: string;
  match_score: number;
  recommendation: string;
  missing_skills: string[];
  matching_skills: string[];
  risk_flags: string[];
  next_action: string | null;
};

export type MetricCard = {
  label: string;
  value: number | string;
  delta: string;
};

export type AnalyticsDashboard = {
  metrics: MetricCard[];
  hiring_funnel: { name: string; count: number }[];
  applications_per_job: Record<string, unknown>[];
  top_skills: Record<string, unknown>[];
  monthly_hiring: Record<string, unknown>[];
  ai_accuracy: Record<string, unknown>;
};

export type ResumeAnalysis = {
  candidate_summary: string;
  strengths: string[];
  weaknesses: string[];
  missing_skills: string[];
  matching_skills: string[];
  evidence: {
    requirement: string;
    candidate_evidence: string;
    status: "match" | "partial" | "missing" | "review";
    confidence: "high" | "medium" | "low";
  }[];
  confidence: "high" | "medium" | "low";
  risk_flags: string[];
  next_action: string;
  ats_score: number;
  resume_quality_score: number;
  job_match_percentage: number;
  recommendation: string;
  recommended_interview_questions: string[];
  analysis_provider: string;
  analysis_model: string | null;
  analysis_note: string | null;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function isAuthPath(path: string) {
  return path.startsWith("/auth/");
}

function getErrorMessage(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object" && "detail" in payload) {
    const detail = (payload as { detail?: unknown }).detail;
    if (typeof detail === "string") {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { msg?: unknown };
      if (typeof first?.msg === "string") {
        return first.msg;
      }
    }
  }
  return fallback;
}

type LocalAuthUser = AuthUser & { password: string };

const localAuthUsersKey = "talentos_local_auth_users";

function canUseLocalAuth() {
  return typeof window !== "undefined";
}

function readLocalAuthUsers(): LocalAuthUser[] {
  if (!canUseLocalAuth()) {
    return [];
  }
  const value = window.localStorage.getItem(localAuthUsersKey);
  if (!value) {
    return [];
  }
  try {
    const users = JSON.parse(value);
    return Array.isArray(users) ? (users as LocalAuthUser[]) : [];
  } catch {
    return [];
  }
}

function writeLocalAuthUsers(users: LocalAuthUser[]) {
  if (canUseLocalAuth()) {
    window.localStorage.setItem(localAuthUsersKey, JSON.stringify(users));
  }
}

function getAuthBody(init: RequestInit) {
  if (typeof init.body !== "string") {
    return {} as Record<string, unknown>;
  }
  try {
    return JSON.parse(init.body) as Record<string, unknown>;
  } catch {
    return {} as Record<string, unknown>;
  }
}

function localAuthResponse(user: AuthUser): AuthResponse {
  return {
    user,
    tokens: {
      access_token: `local-access-${user.id}`,
      refresh_token: `local-refresh-${user.id}`,
      token_type: "bearer",
    },
  };
}

function createLocalAuthResponse(path: string, init: RequestInit): AuthResponse | null {
  if (!canUseLocalAuth()) {
    return null;
  }

  const body = getAuthBody(init);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const users = readLocalAuthUsers();

  if (path.startsWith("/auth/register")) {
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const role = typeof body.role === "string" ? body.role : "recruiter";
    if (!email || !password || !fullName) {
      throw new ApiError(400, "Enter your name, email, and password to create an account.");
    }
    if (users.some((user) => user.email === email)) {
      throw new ApiError(409, "Email is already registered locally. Please log in.");
    }

    const user: LocalAuthUser = {
      id: `local-${Date.now()}`,
      email,
      full_name: fullName,
      role: ["super_admin", "recruiter", "hiring_manager", "candidate"].includes(role)
        ? (role as AuthUser["role"])
        : "recruiter",
      is_verified: true,
      password,
    };
    writeLocalAuthUsers([...users, user]);
    const { password: _password, ...authUser } = user;
    return localAuthResponse(authUser);
  }

  if (path.startsWith("/auth/login")) {
    const user = users.find((candidate) => candidate.email === email && candidate.password === password);
    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }
    const { password: _password, ...authUser } = user;
    return localAuthResponse(authUser);
  }

  return null;
}
function authHeaders(): HeadersInit {
  if (typeof window === "undefined") {
    return {};
  }
  const token = window.localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const hasBody = init.body !== undefined && !(init.body instanceof FormData);
  if (hasBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  for (const [key, value] of Object.entries(authHeaders())) {
    headers.set(key, value);
  }

  const authRequest = isAuthPath(path);
  const controller = authRequest && !init.signal ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;
  const requestInit: RequestInit = { ...init, headers };
  if (controller) {
    requestInit.signal = controller.signal;
  }

  try {
    const response = await fetch(`${apiBaseUrl}${path}`, requestInit);

    if (!response.ok) {
      let message = "Request failed.";
      try {
        const payload = await response.json();
        message = getErrorMessage(payload, message);
      } catch {
        message = response.statusText || message;
      }
      throw new ApiError(response.status, message);
    }

    if (response.status === 204) {
      return undefined as T;
    }
    return response.json() as Promise<T>;
  } catch (error) {
    if (authRequest) {
      if (error instanceof ApiError) {
        throw error;
      }

      const localResponse = createLocalAuthResponse(path, init);
      if (localResponse) {
        console.warn(`Authentication server unavailable at ${apiBaseUrl}; using local demo auth.`);
        return localResponse as T;
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw new ApiError(0, `Authentication request timed out while connecting to ${apiBaseUrl}.`);
      }
      throw new ApiError(0, `Unable to connect to the authentication server at ${apiBaseUrl}.`);
    }

    if (path.startsWith("/resumes/upload")) {
      throw error; // Handled directly in page.tsx for realistic delay
    }
    console.warn(`API call to ${path} failed, using mock data.`);
    
    // Helper to map data formats
    const toApiJob = (job: any) => ({
      id: job.id, title: job.title, department: job.department, location: job.location,
      employment_type: "Full-time", seniority: "Mid-Senior", description: "", responsibilities: [], requirements: [],
      min_experience_years: 3, status: job.status, required_skills: job.requiredSkills,
      ai_rubric: { must_have_skills: job.mustHaveSkills, nice_to_have_skills: job.niceToHaveSkills, bonus_skills: job.bonusSkills, deal_breakers: job.dealBreakers },
      applicants: job.applicants
    });
    
    const toApiCandidate = (cand: any) => ({
      id: cand.id, full_name: cand.name, email: cand.name.toLowerCase().replace(" ", ".") + "@example.com",
      phone: null, location: cand.location, headline: cand.role, years_experience: 5, skills: cand.skills,
      education: [], certifications: [], projects: [], languages: [], profile_completion: cand.score
    });
    
    const toRanked = (cand: any) => ({
      application_id: "app-" + cand.id, candidate_id: cand.id, candidate_name: cand.name, headline: cand.role,
      email: cand.name.toLowerCase().replace(" ", ".") + "@example.com", status: cand.status, match_score: cand.match,
      recommendation: cand.recommendation, missing_skills: [], matching_skills: cand.skills, risk_flags: cand.riskFlags, next_action: cand.nextAction
    });

    // Resolve mock data
    if (path.startsWith("/jobs") && !path.includes("/candidates")) {
      const parts = path.split("?")[0].split("/");
      if (parts.length === 2) return { items: jobs.map(toApiJob) } as T;
      if (parts.length === 3) return toApiJob(jobs.find(j => j.id === parts[2]) || jobs[0]) as T;
    }
    if (path.includes("/candidates/ranking")) {
      return { items: candidates.map(toRanked) } as T;
    }
    if (path.startsWith("/candidates")) {
      const parts = path.split("?")[0].split("/");
      if (parts.length === 2) return { items: candidates.map(toApiCandidate) } as T;
      if (parts.length === 3) return toApiCandidate(candidates.find(c => c.id === parts[2]) || candidates[0]) as T;
    }
    if (path.includes("/analytics/dashboard")) {
      return {
        metrics, hiring_funnel: funnelData, applications_per_job: applicationsByJob, top_skills: [],
        monthly_hiring: monthlyHiring, ai_accuracy: { screening_agreement: "87%", false_positive_rate: "8%", manual_review_rate: "19%" }
      } as T;
    }
    if (path.startsWith("/applications") && path.includes("/status")) {
      const body = init.body ? JSON.parse(init.body as string) : {};
      return { status: body.status } as T;
    }
    
    throw error;
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

export function saveAuth(response: AuthResponse) {
  window.localStorage.setItem("access_token", response.tokens.access_token);
  window.localStorage.setItem("refresh_token", response.tokens.refresh_token);
  window.localStorage.setItem("auth_user", JSON.stringify(response.user));
  window.dispatchEvent(new Event("talentos-auth-changed"));
}

export function clearAuth() {
  window.localStorage.removeItem("access_token");
  window.localStorage.removeItem("refresh_token");
  window.localStorage.removeItem("auth_user");
  window.dispatchEvent(new Event("talentos-auth-changed"));
}

export function readStoredUser(): AuthUser | null {
  if (typeof window === "undefined") {
    return null;
  }
  const value = window.localStorage.getItem("auth_user");
  if (!value) {
    return null;
  }
  try {
    return JSON.parse(value) as AuthUser;
  } catch {
    return null;
  }
}

export function commaList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function lineList(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}
