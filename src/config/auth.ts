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
};

type AuthResponse = { user: AuthUser; token: string; refreshToken?: string };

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
    if (response.status === 401 || response.status === 403) {
      throw new Error(payload?.message || payload?.error || (response.status === 403
        ? "Admin access is required. Please check your account permissions and MFA status."
        : "Your session has expired. Please sign in again."));
    }
    throw new Error(payload?.message || payload?.error || `Request failed (${response.status})`);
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
};

export const getAdminUsers = async (): Promise<AdminUserRecord[]> => {
  const users: AdminUserRecord[] = [];
  const limit = 1000;
  const maxUsers = 100_000;

  while (users.length < maxUsers) {
    const page = await request<AdminUserRecord[]>(
      `/users?limit=${limit}&skip=${users.length}`,
    );
    if (!Array.isArray(page)) {
      throw new Error("The users API returned an invalid response.");
    }
    users.push(...page);
    if (page.length < limit) return users;
  }

  throw new Error("The directory exceeds the supported result limit. Narrow the search in the admin API.");
};

const saveSession = (result: AuthResponse) => {
  localStorage.setItem(AUTH_TOKEN_KEY, result.token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
  return result.user;
};

export const getStoredUser = (): AuthUser | null => {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) as AuthUser : null;
  } catch {
    return null;
  }
};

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
