const API_BASE_URL = (import.meta.env.VITE_API_URL || "https://api.hypegenieai.com/api").replace(/\/$/, "");
const AUTH_TOKEN_KEY = "hype_auth_token";
const AUTH_USER_KEY = "hype_auth_user";

export type AuthUser = {
  personID?: string;
  id?: string;
  role?: "standard_user" | "system_admin";
  email?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  subscriptionStatus?: string;
  subscriptionPlan?: string;
  subscriptionValidUntil?: string | null;
  adminMfaVerifiedAt?: string | null;
  adminMfaMethod?: "email_otp" | null;
};

type AuthResponse = { user: AuthUser; token: string; refreshToken?: string };

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.message || payload?.error || (response.status === 401
      ? "Your session has expired. Please sign in again."
      : response.status === 403
        ? "Admin access is required. Please check your account permissions and MFA status."
        : `Request failed (${response.status})`);
    throw new ApiError(message, response.status);
  }
  return payload as T;
};

export type AdminUserRecord = {
  personID: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  role?: string;
  subscriptionStatus?: string | null;
  subscriptionPlan?: string | null;
  subscriptionValidUntil?: string | null;
  mongoPresent?: boolean;
  neo4jPresent?: boolean;
};

export type AdminUserListResponse = {
  items: AdminUserRecord[];
  total: number;
  limit: number;
  skip: number;
};

export type AdminWaitlistRecord = {
  waitlistID: string;
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  gender: string;
  wantsPremium: boolean;
  consent: boolean;
  consentedAt: string | null;
  source: string;
  createdAt: string | null;
};

export type AdminWaitlistResponse = {
  items: AdminWaitlistRecord[];
  total: number;
  limit: number;
  skip: number;
};

export type AdminPoliticalCandidateResult = {
  candidateID: string;
  name: string;
  partyName: string;
  votes: number;
  percentage: number;
};

export type AdminPoliticalEventResult = {
  eventID: string;
  title: string;
  constituency: string;
  state: string;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string | null;
  totalVotes: number;
  eligibleVotersInArea: number;
  turnoutPct: number;
  candidateResults: AdminPoliticalCandidateResult[];
};

export type AdminPoliticalEventResultsResponse = {
  events: AdminPoliticalEventResult[];
  total: number;
  limit: number;
  skip: number;
};

export const getAdminWaitlist = async (query: { q: string; limit: number; skip: number }) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const params = new URLSearchParams({
    q: query.q,
    limit: String(query.limit),
    skip: String(query.skip),
  });
  const response = await fetch(`/.netlify/functions/admin-waitlist?${params.toString()}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const payload = await response.json().catch(() => ({})) as { message?: string };
  if (!response.ok) {
    throw new ApiError(payload?.message || `Request failed (${response.status})`, response.status);
  }
  return payload as AdminWaitlistResponse;
};

export type AdminUserCreateInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  occupation?: string;
  gender?: string;
};

export type AdminActionEventResponse = {
  success: boolean;
  processed: { eventID: string; eventType: string; status: string }[];
};

export type AdminActionSurveyInput = {
  eventID: string;
  eventType: "health" | "wealth" | "all";
  howManyRecords: number;
  status?: "pending";
  isEvent?: boolean;
  excludeAdminUsers?: true;
  ageRange?: { min?: number; max?: number };
  location?: { city?: string; area?: string; state?: string; country?: string };
  filters?: {
    gender?: "all" | string | string[];
    city?: "all" | string | string[];
    area?: "all" | string | string[];
    state?: "all" | string | string[];
    country?: "all" | string | string[];
    bloodType?: "all" | string | string[];
  };
  fields?: { health?: string[]; wealth?: string[] };
  notes?: string;
};

export type AdminActionPoliticalInput = {
  eventID: string;
  eventType: "political";
  howManyRecords: number;
  isEvent?: boolean;
  excludeAdminUsers?: true;
  location?: { city?: string; area?: string; state?: string; country?: string };
  notes?: string;
  politicalSurvey: {
    title: string;
    description?: string;
    constituency?: string;
    constituencyType?: "lok_sabha" | "assembly" | "other";
    state?: string;
    city?: string;
    area?: string;
    postcode?: string;
    country?: string;
    minEligibleAge: number;
    startsAt: string;
    endsAt: string;
    candidates: {
      candidateID: string;
      name: string;
      partyName: string;
      photoUrl?: string;
      partyLogoUrl?: string;
      manifesto?: string;
    }[];
  };
};

export const createAdminUser = (input: AdminUserCreateInput) =>
  request<{ success: boolean; user: AdminUserRecord }>("/users/admin/create", {
    method: "POST",
    body: JSON.stringify(input),
  });

export type AdminDeletePreview = Record<string, unknown> & {
  user?: AdminUserRecord;
  target?: AdminUserRecord;
  relatedRecords?: unknown;
  mongo?: unknown;
  neo4j?: unknown;
  canDelete?: boolean;
};

export type AdminPremiumPreview = Record<string, unknown> & {
  user?: AdminUserRecord;
  currentSubscription?: unknown;
  proposedGrant?: unknown;
  durationDays?: number;
};

export const getAdminUsers = (query: { q: string; limit: number; skip: number }) => {
  const params = new URLSearchParams({
    q: query.q,
    limit: String(query.limit),
    skip: String(query.skip),
  });
  return request<AdminUserListResponse>(`/users/admin/list?${params.toString()}`);
};

export const getAdminPoliticalEventResults = (query: { q: string; limit: number; skip: number }) => {
  const params = new URLSearchParams({
    q: query.q,
    limit: String(query.limit),
    skip: String(query.skip),
  });
  return request<AdminPoliticalEventResultsResponse>(`/admin-survey/admin-actions/events/political/results?${params.toString()}`);
};

export type AdminMfaChallenge = {
  challengeID: string;
  expiresAt: string;
  method: "email_otp";
  email: string;
};

export const requestAdminMfaChallenge = () =>
  request<AdminMfaChallenge>("/auth/admin-mfa/challenge", {
    method: "POST",
    body: JSON.stringify({}),
  });

export const verifyAdminMfa = async (challengeID: string, otp: string) =>
  saveSession(await request<AuthResponse>("/auth/admin-mfa/verify", {
    method: "POST",
    body: JSON.stringify({ challengeID, otp }),
  }));

export const createAdminActionSurveyEvent = (input: AdminActionSurveyInput) =>
  request<AdminActionEventResponse>("/admin-survey/admin-actions/events/non-political", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const createAdminActionPoliticalEvent = (input: AdminActionPoliticalInput) =>
  request<AdminActionEventResponse>("/admin-survey/admin-actions/events/political", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const previewAdminUserDeletion = (personID: string) =>
  request<AdminDeletePreview>(`/users/admin/${encodeURIComponent(personID)}/delete-preview`, {
    method: "POST",
    body: JSON.stringify({}),
  });

export const deleteAdminUser = (personID: string, confirmPersonID: string) =>
  request<{ success: boolean; message?: string; cleanup?: unknown }>(`/users/${encodeURIComponent(personID)}`, {
    method: "DELETE",
    body: JSON.stringify({ confirmPersonID }),
  });

export const previewAdminPremiumGrant = (personID: string, durationDays: 30 | 90 | 365) =>
  request<AdminPremiumPreview>(`/users/admin/${encodeURIComponent(personID)}/premium/preview`, {
    method: "POST",
    body: JSON.stringify({ durationDays }),
  });

export const grantAdminPremium = (personID: string, durationDays: 30 | 90 | 365, confirmPersonID: string) =>
  request<{ success: boolean; user?: AdminUserRecord }>(`/users/admin/${encodeURIComponent(personID)}/premium/grant`, {
    method: "POST",
    body: JSON.stringify({ durationDays, confirmPersonID }),
  });

export const revokeAdminPremium = (personID: string, confirmPersonID: string) =>
  request<{ success: boolean; message?: string; user?: AdminUserRecord }>(`/users/admin/${encodeURIComponent(personID)}/premium/revoke`, {
    method: "POST",
    body: JSON.stringify({ confirmPersonID }),
  });

const saveSession = (result: AuthResponse) => {
  localStorage.setItem(AUTH_TOKEN_KEY, result.token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
  return result.user;
};

export const getStoredUser = (): AuthUser | null => {
  if (!localStorage.getItem(AUTH_TOKEN_KEY)) {
    localStorage.removeItem(AUTH_USER_KEY);
    return null;
  }

  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) as AuthUser : null;
  } catch {
    signOut();
    return null;
  }
};

export const getCurrentUserProfile = () => request<AuthUser>("/users/me");

export const signIn = async (email: string, password: string) =>
  saveSession(await request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, identifier: email, password }),
  }));

export const signUp = async (input: { firstName: string; lastName: string; email: string; password: string }) =>
  saveSession(await request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  }));

export const checkEmailExists = async (email: string) =>
  (await request<{ exists: boolean }>("/auth/email-exists", { method: "POST", body: JSON.stringify({ email }) })).exists;

export const sendEmailOtp = (email: string) =>
  request<{ retryAfterSeconds?: number }>("/auth/email-otp/send", { method: "POST", body: JSON.stringify({ email, purpose: "onboarding", mode: "realtime" }) });

export const verifyEmailOtp = (email: string, otp: string) =>
  request<{ success: boolean }>("/auth/email-otp/verify", { method: "POST", body: JSON.stringify({ email, otp, purpose: "onboarding" }) });

export const checkPhoneAvailability = (phone: string) =>
  request<{ exists: boolean; realtimePhoneOtpEnabled?: boolean }>("/auth/phone-exists", { method: "POST", body: JSON.stringify({ phone }) });

export const sendPhoneOtp = (phone: string) =>
  request<{ retryAfterSeconds?: number }>("/auth/phone-otp/send", { method: "POST", body: JSON.stringify({ phone, purpose: "onboarding", mode: "realtime" }) });

export const verifyPhoneOtp = (phone: string, otp: string) =>
  request<{ success: boolean }>("/auth/phone-otp/verify", { method: "POST", body: JSON.stringify({ phone, otp, purpose: "onboarding" }) });

export type SignupDetails = {
  firstName: string; lastName: string; email: string; password: string; phone: string;
  gender: string; occupation: string; skills: string[]; hobbies: string[];
  governanceRules: string[]; defaultCurrency: string; dateOfBirth?: string;
  birthTime?: string; birthPlace?: string; contextData?: Record<string, unknown>;
};

export const completeSignup = async (input: SignupDetails) =>
  saveSession(await request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ ...input, currencyCode: input.defaultCurrency }),
  }));

export const startPasswordReset = (identifier: string) =>
  request<{ email?: string; retryAfterSeconds?: number }>("/auth/password-reset/start", {
    method: "POST",
    body: JSON.stringify({ identifier, mode: "realtime" }),
  });

export const resetPasswordWithOtp = (input: { email: string; otp: string; newPassword: string; confirmPassword: string }) =>
  request<{ success: boolean }>("/auth/password-reset/confirm", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const signOut = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
};

export const getSubscriptionPlans = () =>
  request<{ plans: Array<{ id: "monthly" | "quarterly" | "yearly"; label: string; amountInr: number; perks?: string[] }>; trialDays: number }>("/auth/subscription/plans");

export const createSubscriptionPaymentLink = (planId: "monthly" | "quarterly" | "yearly") =>
  request<{ paymentLink: { short_url?: string; id?: string }; plan: { label: string; amountInr: number } }>("/auth/subscription/payment-link", {
    method: "POST",
    body: JSON.stringify({ planId }),
  });
