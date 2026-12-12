import { AlertCircle, ArrowLeft, Ban, ChevronLeft, ChevronRight, Check, Crown, KeyRound, LoaderCircle, LockKeyhole, RefreshCw, Search, ShieldCheck, Trash2, UserPlus, UserRound, X } from "lucide-react";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  AdminMfaChallenge,
  AdminDeletePreview,
  AdminPoliticalEventResult,
  AdminPremiumPreview,
  AdminUserRecord,
  AdminWaitlistRecord,
  ApiError,
  createAdminUser,
  deleteAdminUser,
  getAdminUsers,
  getAdminWaitlist,
  getAdminPoliticalEventResults,
  grantAdminPremium,
  previewAdminPremiumGrant,
  previewAdminUserDeletion,
  getStoredUser,
  requestAdminMfaChallenge,
  revokeAdminPremium,
  resetPasswordWithOtp,
  signOut,
  startPasswordReset,
  verifyAdminMfa,
} from "../config/auth";

const pageSize = 25;
const inputClass = "w-full rounded-xl border border-white/10 bg-[#071126] px-4 py-3 text-white outline-none transition focus:border-primary";
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])\S{10,}$/;
const ADMIN_MFA_CHALLENGE_KEY = "hype_admin_mfa_challenge";

const readStoredAdminMfaChallenge = (): AdminMfaChallenge | null => {
  try {
    const raw = sessionStorage.getItem(ADMIN_MFA_CHALLENGE_KEY);
    if (!raw) return null;
    const challenge = JSON.parse(raw) as AdminMfaChallenge;
    return challenge.challengeID && Date.parse(challenge.expiresAt) > Date.now() ? challenge : null;
  } catch {
    return null;
  }
};

const isAdminMfaError = (error: unknown) =>
  error instanceof ApiError &&
  error.status === 403 &&
  /admin mfa verification (required|expired)/i.test(error.message);

const displayName = (user: AdminUserRecord) =>
  `${user.firstName || ""} ${user.lastName || ""}`.trim() || "—";

const formatDate = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};

const hasPremiumAccess = (user: AdminUserRecord) => {
  const status = String(user.subscriptionStatus || "").trim().toLowerCase();
  if (status === "expired" || status === "past_due" || status === "cancelled") return false;
  if (status === "active" || status === "trial") {
    if (!user.subscriptionValidUntil) return true;
    const validUntil = Date.parse(user.subscriptionValidUntil);
    return Number.isFinite(validUntil) && validUntil >= Date.now();
  }
  return !status && !user.subscriptionValidUntil;
};

const maskEmail = (email: string) => {
  const [name, domain] = email.split("@");
  return domain ? `${name.slice(0, 1)}***@${domain}` : "the registered email";
};

export default function AdminUsersPage() {
  const admin = getStoredUser();
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [waitlistEntries, setWaitlistEntries] = useState<AdminWaitlistRecord[]>([]);
  const [waitlistTotal, setWaitlistTotal] = useState(0);
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [waitlistError, setWaitlistError] = useState("");
  const [waitlistSearch, setWaitlistSearch] = useState("");
  const [debouncedWaitlistSearch, setDebouncedWaitlistSearch] = useState("");
  const [waitlistPage, setWaitlistPage] = useState(0);
  const [politicalResults, setPoliticalResults] = useState<AdminPoliticalEventResult[]>([]);
  const [politicalResultsTotal, setPoliticalResultsTotal] = useState(0);
  const [politicalResultsLoading, setPoliticalResultsLoading] = useState(false);
  const [politicalResultsError, setPoliticalResultsError] = useState("");
  const [politicalResultsSearch, setPoliticalResultsSearch] = useState("");
  const [debouncedPoliticalResultsSearch, setDebouncedPoliticalResultsSearch] = useState("");
  const [politicalResultsPage, setPoliticalResultsPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [adminAction, setAdminAction] = useState<"delete" | "premium" | "revoke" | null>(null);
  const [actionTarget, setActionTarget] = useState<AdminUserRecord | null>(null);
  const [preview, setPreview] = useState<AdminDeletePreview | AdminPremiumPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [premiumDuration, setPremiumDuration] = useState<30 | 90 | 365>(30);
  const [resetTarget, setResetTarget] = useState<AdminUserRecord | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [mfaChallenge, setMfaChallenge] = useState<AdminMfaChallenge | null>(readStoredAdminMfaChallenge);
  const mfaChallengeRef = useRef(mfaChallenge);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaLoading, setMfaLoading] = useState(false);
  const [mfaError, setMfaError] = useState("");
  const [adminAccessVerified, setAdminAccessVerified] = useState(false);
  const [creationOpen, setCreationOpen] = useState(false);
  const [creationLoading, setCreationLoading] = useState(false);
  const [creationError, setCreationError] = useState("");
  const [creationForm, setCreationForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    occupation: "",
    gender: "",
    password: "",
    confirmPassword: "",
  });

  const storeMfaChallenge = (challenge: AdminMfaChallenge | null) => {
    mfaChallengeRef.current = challenge;
    setMfaChallenge(challenge);
    if (challenge) sessionStorage.setItem(ADMIN_MFA_CHALLENGE_KEY, JSON.stringify(challenge));
    else sessionStorage.removeItem(ADMIN_MFA_CHALLENGE_KEY);
  };

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getAdminUsers({
        q: debouncedSearch,
        limit: pageSize,
        skip: page * pageSize,
      });
      setAdminAccessVerified(true);
      setUsers(result.items);
      setTotal(result.total);
    } catch (loadError) {
      setAdminAccessVerified(false);
      if (isAdminMfaError(loadError)) {
        setUsers([]);
        setTotal(0);
        setError("");
        if (!mfaChallengeRef.current) {
          setMfaLoading(true);
          setMfaError("");
          try {
            storeMfaChallenge(await requestAdminMfaChallenge());
          } catch (challengeError) {
            setError(challengeError instanceof Error ? challengeError.message : "Unable to send an admin verification code.");
          } finally {
            setMfaLoading(false);
          }
        }
        return;
      }
      setError(loadError instanceof Error ? loadError.message : "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  const loadWaitlist = useCallback(async () => {
    setWaitlistLoading(true);
    setWaitlistError("");
    try {
      const result = await getAdminWaitlist({
        q: debouncedWaitlistSearch,
        limit: pageSize,
        skip: waitlistPage * pageSize,
      });
      setWaitlistEntries(result.items);
      setWaitlistTotal(result.total);
    } catch (loadError) {
      if (isAdminMfaError(loadError)) {
        setWaitlistEntries([]);
        setWaitlistTotal(0);
        setAdminAccessVerified(false);
        if (!mfaChallengeRef.current) {
          setMfaLoading(true);
          setMfaError("");
          try {
            storeMfaChallenge(await requestAdminMfaChallenge());
          } catch (challengeError) {
            setWaitlistError(challengeError instanceof Error ? challengeError.message : "Unable to send an admin verification code.");
          } finally {
            setMfaLoading(false);
          }
        }
      } else {
        setWaitlistEntries([]);
        setWaitlistTotal(0);
        setWaitlistError(loadError instanceof Error ? loadError.message : "Unable to load waitlist entries.");
      }
    } finally {
      setWaitlistLoading(false);
    }
  }, [debouncedWaitlistSearch, waitlistPage]);

  const loadPoliticalResults = useCallback(async () => {
    setPoliticalResultsLoading(true);
    setPoliticalResultsError("");
    try {
      const result = await getAdminPoliticalEventResults({
        q: debouncedPoliticalResultsSearch,
        limit: pageSize,
        skip: politicalResultsPage * pageSize,
      });
      setPoliticalResults(result.events);
      setPoliticalResultsTotal(result.total);
    } catch (loadError) {
      setPoliticalResults([]);
      setPoliticalResultsTotal(0);
      if (isAdminMfaError(loadError)) {
        setAdminAccessVerified(false);
        if (!mfaChallengeRef.current) {
          setMfaLoading(true);
          setMfaError("");
          try {
            storeMfaChallenge(await requestAdminMfaChallenge());
          } catch (challengeError) {
            setPoliticalResultsError(challengeError instanceof Error ? challengeError.message : "Unable to send an admin verification code.");
          } finally {
            setMfaLoading(false);
          }
        }
      } else {
        setPoliticalResultsError(loadError instanceof Error ? loadError.message : "Unable to load political event results.");
      }
    } finally {
      setPoliticalResultsLoading(false);
    }
  }, [debouncedPoliticalResultsSearch, politicalResultsPage]);

  const sendAdminMfaCode = async () => {
    setMfaLoading(true);
    setMfaError("");
    try {
      storeMfaChallenge(await requestAdminMfaChallenge());
      setMfaCode("");
    } catch (challengeError) {
      setMfaError(challengeError instanceof Error ? challengeError.message : "Unable to send an admin verification code.");
    } finally {
      setMfaLoading(false);
    }
  };

  const submitAdminMfa = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const challenge = mfaChallengeRef.current;
    if (!challenge || !/^\d{6}$/.test(mfaCode)) return;
    setMfaLoading(true);
    setMfaError("");
    try {
      await verifyAdminMfa(challenge.challengeID, mfaCode);
      storeMfaChallenge(null);
      setMfaCode("");
      await loadUsers();
    } catch (verificationError) {
      setMfaError(verificationError instanceof Error ? verificationError.message : "Unable to verify admin access.");
    } finally {
      setMfaLoading(false);
    }
  };

  useEffect(() => { void loadUsers(); }, [loadUsers]);

  useEffect(() => {
    if (adminAccessVerified) void loadWaitlist();
  }, [adminAccessVerified, loadWaitlist]);

  useEffect(() => {
    if (adminAccessVerified) void loadPoliticalResults();
  }, [adminAccessVerified, loadPoliticalResults]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(0);
      setDebouncedSearch(search.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setWaitlistPage(0);
      setDebouncedWaitlistSearch(waitlistSearch.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [waitlistSearch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPoliticalResultsPage(0);
      setDebouncedPoliticalResultsSearch(politicalResultsSearch.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [politicalResultsSearch]);

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const waitlistPageCount = Math.max(1, Math.ceil(waitlistTotal / pageSize));
  const politicalResultsPageCount = Math.max(1, Math.ceil(politicalResultsTotal / pageSize));
  const pageUsers = users;

  const closeAdminAction = () => {
    if (actionLoading || previewLoading) return;
    setAdminAction(null);
    setActionTarget(null);
    setPreview(null);
    setConfirmation("");
    setActionError("");
    setActionNotice("");
  };

  const beginAdminAction = async (target: AdminUserRecord, action: "delete" | "premium" | "revoke") => {
    setAdminAction(action);
    setActionTarget(target);
    setPreview(null);
    setConfirmation("");
    setActionError("");
    setActionNotice("");
    if (action === "revoke") return;
    setPreviewLoading(true);
    try {
      const result = action === "delete"
        ? await previewAdminUserDeletion(target.personID)
        : await previewAdminPremiumGrant(target.personID, premiumDuration);
      setPreview(result);
    } catch (previewError) {
      setActionError(previewError instanceof Error ? previewError.message : "Unable to load operation preview.");
    } finally {
      setPreviewLoading(false);
    }
  };

  const refreshPremiumPreview = async (durationDays: 30 | 90 | 365) => {
    if (!actionTarget) return;
    setPremiumDuration(durationDays);
    setPreviewLoading(true);
    setPreview(null);
    setActionError("");
    try {
      setPreview(await previewAdminPremiumGrant(actionTarget.personID, durationDays));
    } catch (previewError) {
      setActionError(previewError instanceof Error ? previewError.message : "Unable to load premium preview.");
    } finally {
      setPreviewLoading(false);
    }
  };

  const confirmAdminAction = async () => {
    if (!actionTarget || confirmation.trim() !== actionTarget.personID) {
      setActionError("Type the exact personID shown in the preview to confirm.");
      return;
    }
    if (adminAction === "delete" && (preview as AdminDeletePreview | null)?.canDelete === false) {
      setActionError("The server preview marks this account as unsafe to delete.");
      return;
    }
    setActionLoading(true);
    setActionError("");
    setActionNotice("");
    try {
      if (adminAction === "delete") {
        const result = await deleteAdminUser(actionTarget.personID, confirmation.trim());
        setNotice(result.message || `Deleted ${actionTarget.personID}. Cleanup completed.`);
      } else if (adminAction === "premium") {
        await grantAdminPremium(actionTarget.personID, premiumDuration, confirmation.trim());
        setNotice(`Premium access granted for ${premiumDuration} days.`);
      } else if (adminAction === "revoke") {
        const result = await revokeAdminPremium(actionTarget.personID, confirmation.trim());
        setNotice(result.message || `Premium access revoked for ${actionTarget.personID}.`);
      }
      setAdminAction(null);
      setActionTarget(null);
      setPreview(null);
      setConfirmation("");
      await loadUsers();
    } catch (operationError) {
      setActionError(operationError instanceof Error ? operationError.message : "The operation failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const beginReset = (user: AdminUserRecord) => {
    setResetTarget(user);
    setOtpSent(false);
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setActionError("");
    setActionNotice("");
  };

  const closeReset = () => {
    if (actionLoading) return;
    setResetTarget(null);
    setOtpSent(false);
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setActionError("");
    setActionNotice("");
  };

  const sendOtp = async () => {
    if (!resetTarget?.email) {
      setActionError("This account has no email address available for password recovery.");
      return;
    }
    setActionLoading(true);
    setActionError("");
    setActionNotice("");
    try {
      await startPasswordReset(resetTarget.email);
      setOtpSent(true);
      setActionNotice(`A verification code was requested for ${maskEmail(resetTarget.email)}. The account owner must provide the code.`);
    } catch (sendError) {
      setActionError(sendError instanceof Error ? sendError.message : "Unable to request a password-reset code.");
    } finally {
      setActionLoading(false);
    }
  };

  const completeReset = async () => {
    if (!resetTarget?.email) return;
    if (!/^\d{6}$/.test(otp)) {
      setActionError("Enter the six-digit code provided by the account owner.");
      return;
    }
    if (!passwordPattern.test(newPassword)) {
      setActionError("Password must be 10+ characters with uppercase, lowercase, number, and symbol, and no spaces.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setActionError("Passwords do not match.");
      return;
    }
    setActionLoading(true);
    setActionError("");
    setActionNotice("");
    try {
      await resetPasswordWithOtp({
        email: resetTarget.email,
        otp,
        newPassword,
        confirmPassword,
      });
      setActionNotice("Password reset completed using the account owner's email code.");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setOtpSent(false);
    } catch (resetError) {
      setActionError(resetError instanceof Error ? resetError.message : "Unable to reset the password.");
    } finally {
      setActionLoading(false);
    }
  };

  const submitCreateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreationError("");
    if (!passwordPattern.test(creationForm.password)) {
      setCreationError("Password must be 10+ characters with uppercase, lowercase, number, and symbol, and no spaces.");
      return;
    }
    if (creationForm.password !== creationForm.confirmPassword) {
      setCreationError("Passwords do not match.");
      return;
    }
    setCreationLoading(true);
    try {
      const result = await createAdminUser({
        firstName: creationForm.firstName.trim(),
        lastName: creationForm.lastName.trim(),
        email: creationForm.email.trim(),
        password: creationForm.password,
        phone: creationForm.phone.trim() || undefined,
        occupation: creationForm.occupation.trim() || undefined,
        gender: creationForm.gender || undefined,
      });
      setNotice(`Created standard user ${result.user.email || result.user.personID}. Share the initial password securely; it is not emailed.`);
      setCreationForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        occupation: "",
        gender: "",
        password: "",
        confirmPassword: "",
      });
      setCreationOpen(false);
      await loadUsers();
    } catch (createError) {
      setCreationError(createError instanceof Error ? createError.message : "Unable to create the user.");
    } finally {
      setCreationLoading(false);
    }
  };

  if (admin?.role !== "system_admin") {
    return (
      <main className="min-h-screen bg-background px-5 py-16 text-white">
        <section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-2xl">
          <LockKeyhole className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-5 font-display text-3xl font-bold">Admin access required</h1>
          <p className="mt-3 text-sm leading-6 text-white/60">
            Sign in with an administrator account. The API independently enforces admin authorization and fresh MFA.
          </p>
          <a href="/" className="btn-primary mt-7 inline-flex px-7 py-4">Back to sign in</a>
        </section>
      </main>
    );
  }

  const startIndex = total ? page * pageSize + 1 : 0;
  const endIndex = Math.min((page + 1) * pageSize, total);

  return (
    <main className="min-h-screen bg-background px-4 pb-12 pt-8 text-white sm:px-7 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary"><ShieldCheck className="h-6 w-6" /></div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[.25em] text-primary">HyPe administration</p>
              <h1 className="mt-1 font-display text-3xl font-black sm:text-4xl">Users</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {adminAccessVerified && (
              <>
                <a href="/admin/actions/survey" className="btn-outline px-4 py-3 text-xs">Admin survey</a>
                <a href="/admin/actions/political-survey" className="btn-outline px-4 py-3 text-xs">Political survey</a>
              </>
            )}
            {adminAccessVerified && (
              <button
                type="button"
                onClick={() => { setCreationOpen((open) => !open); setCreationError(""); }}
                className="btn-primary flex items-center gap-2 px-4 py-3 text-xs"
              >
                <UserPlus className="h-4 w-4" />Create user
              </button>
            )}
            <button type="button" onClick={() => void loadUsers()} disabled={loading} className="btn-outline flex items-center gap-2 px-4 py-3 text-xs disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh
            </button>
            <button type="button" onClick={() => { signOut(); window.location.assign("/"); }} className="btn-outline px-4 py-3 text-xs">Sign out</button>
          </div>
        </header>

        {mfaChallenge && (
          <section aria-labelledby="admin-mfa-title" className="mb-6 rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:p-6">
            <form onSubmit={(event) => void submitAdminMfa(event)} className="mx-auto max-w-xl">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
                <div className="flex-1">
                  <h2 id="admin-mfa-title" className="font-display text-xl font-bold">Verify admin access</h2>
                  <p className="mt-1 text-sm leading-6 text-white/65">
                    Enter the six-digit code sent to {mfaChallenge.email}. The code expires in five minutes.
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <input
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      maxLength={6}
                      value={mfaCode}
                      onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                      className={`${inputClass} sm:max-w-[220px]`}
                      placeholder="Six-digit code"
                      aria-label="Admin email verification code"
                    />
                    <button type="submit" disabled={mfaLoading || mfaCode.length !== 6} className="btn-primary flex items-center justify-center gap-2 px-5 py-3 text-xs disabled:cursor-not-allowed disabled:opacity-50">
                      {mfaLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}
                      Verify code
                    </button>
                    <button type="button" onClick={() => void sendAdminMfaCode()} disabled={mfaLoading} className="btn-outline px-4 py-3 text-xs disabled:opacity-50">
                      Send new code
                    </button>
                  </div>
                  {mfaError && <p role="alert" className="mt-3 text-sm text-red-200">{mfaError}</p>}
                </div>
              </div>
            </form>
          </section>
        )}

        {creationOpen && adminAccessVerified && (
          <section aria-labelledby="create-user-title" className="mb-6 rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="create-user-title" className="font-display text-xl font-bold">Create standard user</h2>
                <p className="mt-1 text-sm leading-6 text-white/60">
                  The initial password is set here and is not emailed. Share it through a secure channel and ask the user to change it.
                </p>
              </div>
              <button type="button" aria-label="Close create user form" onClick={() => setCreationOpen(false)} className="rounded-lg border border-white/10 p-2 text-white/60 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={(event) => void submitCreateUser(event)} className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-white/75">
                <span>First name <span className="text-red-300">*</span></span>
                <input required autoComplete="given-name" maxLength={100} value={creationForm.firstName} onChange={(event) => setCreationForm((form) => ({ ...form, firstName: event.target.value }))} className={inputClass} />
              </label>
              <label className="space-y-2 text-sm text-white/75">
                <span>Last name <span className="text-red-300">*</span></span>
                <input required autoComplete="family-name" maxLength={100} value={creationForm.lastName} onChange={(event) => setCreationForm((form) => ({ ...form, lastName: event.target.value }))} className={inputClass} />
              </label>
              <label className="space-y-2 text-sm text-white/75">
                <span>Email <span className="text-red-300">*</span></span>
                <input required type="email" autoComplete="email" maxLength={254} value={creationForm.email} onChange={(event) => setCreationForm((form) => ({ ...form, email: event.target.value }))} className={inputClass} />
              </label>
              <label className="space-y-2 text-sm text-white/75">
                <span>Phone (optional)</span>
                <input type="tel" autoComplete="tel" maxLength={32} value={creationForm.phone} onChange={(event) => setCreationForm((form) => ({ ...form, phone: event.target.value }))} className={inputClass} />
              </label>
              <label className="space-y-2 text-sm text-white/75">
                <span>Occupation (optional)</span>
                <input maxLength={100} value={creationForm.occupation} onChange={(event) => setCreationForm((form) => ({ ...form, occupation: event.target.value }))} className={inputClass} />
              </label>
              <label className="space-y-2 text-sm text-white/75">
                <span>Gender (optional)</span>
                <select value={creationForm.gender} onChange={(event) => setCreationForm((form) => ({ ...form, gender: event.target.value }))} className={inputClass}>
                  <option value="">Not specified</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>
              <label className="space-y-2 text-sm text-white/75">
                <span>Initial password <span className="text-red-300">*</span></span>
                <input required type="password" autoComplete="new-password" value={creationForm.password} onChange={(event) => setCreationForm((form) => ({ ...form, password: event.target.value }))} className={inputClass} />
              </label>
              <label className="space-y-2 text-sm text-white/75">
                <span>Confirm password <span className="text-red-300">*</span></span>
                <input required type="password" autoComplete="new-password" value={creationForm.confirmPassword} onChange={(event) => setCreationForm((form) => ({ ...form, confirmPassword: event.target.value }))} className={inputClass} />
              </label>
              <p className="text-xs leading-5 text-white/45 md:col-span-2">Use at least 10 characters with uppercase and lowercase letters, a number, and a symbol. Spaces are not allowed.</p>
              {creationError && <p role="alert" className="text-sm text-red-200 md:col-span-2">{creationError}</p>}
              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button type="submit" disabled={creationLoading} className="btn-primary flex items-center justify-center gap-2 px-5 py-3 text-xs disabled:cursor-not-allowed disabled:opacity-50">
                  {creationLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                  Create account
                </button>
                <button type="button" disabled={creationLoading} onClick={() => setCreationOpen(false)} className="btn-outline px-5 py-3 text-xs disabled:opacity-50">Cancel</button>
              </div>
            </form>
          </section>
        )}

        <section className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="glass-card rounded-2xl p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">Accounts loaded</p>
            <p className="mt-2 font-display text-3xl font-bold">{loading ? "—" : total.toLocaleString()}</p>
          </div>
          <div className="glass-card rounded-2xl p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">Matching users</p>
            <p className="mt-2 font-display text-3xl font-bold">{loading ? "—" : total.toLocaleString()}</p>
          </div>
          <div className="glass-card rounded-2xl p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">Directory access</p>
            <p className="mt-2 flex items-center justify-center gap-2 text-sm font-semibold text-emerald-300"><ShieldCheck className="h-4 w-4" />API-protected admin route</p>
          </div>
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-white/70">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p>The admin API enforces administrator authorization and fresh MFA for privileged requests. This page only reflects its response.</p>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-white/65">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-white/50" />
            <p>Password resets use the account owner's email OTP. Ask the owner for the code; the page never retrieves or displays it.</p>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#061025]/90 shadow-2xl">
          <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="font-display text-xl font-bold">User directory</h2>
              <p className="mt-1 text-sm text-white/50">Search name, phone, email, role, or personID.</p>
            </div>
            <label className="relative block w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} className={`${inputClass} pl-11`} placeholder="Search users" aria-label="Search users" />
            </label>
          </div>

          {error && <div role="alert" className="m-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />{error}</div>}
          {notice && <p role="status" className="m-5 rounded-xl border border-emerald-300/20 bg-emerald-300/5 p-4 text-sm text-emerald-200">{notice}</p>}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
              <thead className="bg-white/[0.03] text-[11px] uppercase tracking-widest text-white/50">
                <tr>
                  <th className="px-5 py-4 font-bold">Name</th>
                  <th className="px-5 py-4 font-bold">Phone</th>
                  <th className="px-5 py-4 font-bold">Email</th>
                  <th className="px-5 py-4 font-bold">Role</th>
                  <th className="px-5 py-4 font-bold">MongoDB</th>
                  <th className="px-5 py-4 font-bold">Neo4j</th>
                  <th className="px-5 py-4 font-bold">PersonID</th>
                  <th className="px-5 py-4 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {loading && <tr><td colSpan={8} className="px-5 py-16 text-center text-white/50"><LoaderCircle className="mx-auto mb-3 h-6 w-6 animate-spin text-primary" />Loading users…</td></tr>}
                {!loading && !error && pageUsers.map((user) => (
                  <tr key={user.personID} className="transition hover:bg-white/[0.025]">
                    <td className="px-5 py-4 font-semibold text-white"><span className="flex items-center gap-2"><UserRound className="h-4 w-4 text-primary/70" />{displayName(user)}</span></td>
                    <td className="px-5 py-4 text-white/70">{user.phone || "—"}</td>
                    <td className="px-5 py-4 text-white/70">{user.email || "—"}</td>
                    <td className="px-5 py-4"><span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/75">{user.role || "—"}</span></td>
                    <td className="px-5 py-4">{user.mongoPresent ? <span className="text-emerald-300">Yes</span> : <span className="text-white/40">No</span>}</td>
                    <td className="px-5 py-4">{user.neo4jPresent ? <span className="text-emerald-300">Yes</span> : <span className="text-white/40">No</span>}</td>
                    <td className="px-5 py-4 font-mono text-xs text-white/55">{user.personID}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => beginReset(user)} disabled={!user.email} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-bold text-white/80 transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40">
                          <KeyRound className="h-3.5 w-3.5" />Reset password
                        </button>
                        <button type="button" onClick={() => void beginAdminAction(user, "delete")} disabled={user.role === "system_admin" || actionLoading} title={user.role === "system_admin" ? "System-admin accounts cannot be deleted." : "Preview related records before deletion."} className="rounded-lg border border-white/10 p-2 text-white/65 hover:border-red-400/40 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                        <button type="button" onClick={() => void beginAdminAction(user, "premium")} disabled={user.role !== "standard_user" || actionLoading} title={user.role !== "standard_user" ? "Premium grants are restricted to standard users." : "Preview premium grant."} className="rounded-lg border border-white/10 p-2 text-white/65 hover:border-amber-300/40 hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-30"><Crown className="h-4 w-4" /></button>
                        {user.role === "standard_user" && hasPremiumAccess(user) && (
                          <button type="button" onClick={() => void beginAdminAction(user, "revoke")} disabled={actionLoading} title="Revoke premium access." aria-label={`Revoke premium access for ${displayName(user)}`} className="rounded-lg border border-white/10 p-2 text-white/65 hover:border-red-400/40 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"><Ban className="h-4 w-4" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && !error && pageUsers.length === 0 && <tr><td colSpan={8} className="px-5 py-16 text-center text-white/45">No users match this search.</td></tr>}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 text-sm text-white/50">
            <span>Showing {startIndex}–{endIndex} of {total.toLocaleString()}</span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous page" onClick={() => setPage((value) => Math.max(0, value - 1))} disabled={page === 0 || loading} className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
              <span className="min-w-20 text-center text-xs">Page {page + 1} of {pageCount}</span>
              <button type="button" aria-label="Next page" onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} disabled={page >= pageCount - 1 || loading} className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </section>

        {adminAccessVerified && (
          <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[#061025]/90 shadow-2xl">
            <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="font-display text-xl font-bold">Waitlist</h2>
                <p className="mt-1 text-sm text-white/50">Waitlist submissions and the contact details they provided.</p>
              </div>
              <div className="flex w-full gap-3 sm:max-w-lg">
                <label className="relative block min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <input value={waitlistSearch} onChange={(event) => setWaitlistSearch(event.target.value)} className={`${inputClass} pl-11`} placeholder="Search waitlist" aria-label="Search waitlist" />
                </label>
                <button type="button" onClick={() => void loadWaitlist()} disabled={waitlistLoading} className="btn-outline flex shrink-0 items-center gap-2 px-4 py-3 text-xs disabled:opacity-50">
                  <RefreshCw className={`h-4 w-4 ${waitlistLoading ? "animate-spin" : ""}`} />Refresh
                </button>
              </div>
            </div>

            {waitlistError && <div role="alert" className="m-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />{waitlistError}</div>}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1200px] border-collapse text-left text-sm">
                <thead className="bg-white/[0.03] text-[11px] uppercase tracking-widest text-white/50">
                  <tr>
                    <th className="px-5 py-4 font-bold">Waitlist ID</th>
                    <th className="px-5 py-4 font-bold">Name</th>
                    <th className="px-5 py-4 font-bold">Email</th>
                    <th className="px-5 py-4 font-bold">Phone</th>
                    <th className="px-5 py-4 font-bold">Gender</th>
                    <th className="px-5 py-4 font-bold">Premium interest</th>
                    <th className="px-5 py-4 font-bold">Consent</th>
                    <th className="px-5 py-4 font-bold">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {waitlistLoading && <tr><td colSpan={8} className="px-5 py-16 text-center text-white/50"><LoaderCircle className="mx-auto mb-3 h-6 w-6 animate-spin text-primary" />Loading waitlist…</td></tr>}
                  {!waitlistLoading && !waitlistError && waitlistEntries.map((entry) => (
                    <tr key={entry.waitlistID} className="transition hover:bg-white/[0.025]">
                      <td className="px-5 py-4 font-mono text-xs text-white/55">{entry.waitlistID}</td>
                      <td className="px-5 py-4 font-semibold text-white">{entry.fullName || "—"}</td>
                      <td className="px-5 py-4 text-white/70">{entry.email || "—"}</td>
                      <td className="px-5 py-4 text-white/70">{[entry.countryCode, entry.phone].filter(Boolean).join(" ") || "—"}</td>
                      <td className="px-5 py-4 text-white/70">{entry.gender || "—"}</td>
                      <td className="px-5 py-4">{entry.wantsPremium ? <span className="text-emerald-300">Yes</span> : <span className="text-white/40">No</span>}</td>
                      <td className="px-5 py-4">{entry.consent ? <span className="text-emerald-300">Yes</span> : <span className="text-white/40">No</span>}</td>
                      <td className="px-5 py-4 text-white/60">{formatDate(entry.createdAt)}</td>
                    </tr>
                  ))}
                  {!waitlistLoading && !waitlistError && waitlistEntries.length === 0 && <tr><td colSpan={8} className="px-5 py-16 text-center text-white/45">No waitlist entries found.</td></tr>}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 text-sm text-white/50">
              <span>Showing {waitlistTotal ? waitlistPage * pageSize + 1 : 0}–{Math.min((waitlistPage + 1) * pageSize, waitlistTotal)} of {waitlistTotal.toLocaleString()}</span>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Previous waitlist page" onClick={() => setWaitlistPage((value) => Math.max(0, value - 1))} disabled={waitlistPage === 0 || waitlistLoading} className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
                <span className="min-w-20 text-center text-xs">Page {waitlistPage + 1} of {waitlistPageCount}</span>
                <button type="button" aria-label="Next waitlist page" onClick={() => setWaitlistPage((value) => Math.min(waitlistPageCount - 1, value + 1))} disabled={waitlistPage >= waitlistPageCount - 1 || waitlistLoading} className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          </section>
        )}

        {adminAccessVerified && (
          <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[#061025]/90 shadow-2xl">
            <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="font-display text-xl font-bold">Political event results</h2>
                <p className="mt-1 text-sm text-white/50">Aggregated candidate totals only; individual votes and voter identities are not shown.</p>
              </div>
              <div className="flex w-full gap-3 sm:max-w-lg">
                <label className="relative block min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <input value={politicalResultsSearch} onChange={(event) => setPoliticalResultsSearch(event.target.value)} className={`${inputClass} pl-11`} placeholder="Search events" aria-label="Search political events" />
                </label>
                <button type="button" onClick={() => void loadPoliticalResults()} disabled={politicalResultsLoading} className="btn-outline flex shrink-0 items-center gap-2 px-4 py-3 text-xs disabled:opacity-50">
                  <RefreshCw className={`h-4 w-4 ${politicalResultsLoading ? "animate-spin" : ""}`} />Refresh
                </button>
              </div>
            </div>

            {politicalResultsError && <div role="alert" className="m-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />{politicalResultsError}</div>}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1250px] border-collapse text-left text-sm">
                <thead className="bg-white/[0.03] text-[11px] uppercase tracking-widest text-white/50">
                  <tr>
                    <th className="px-5 py-4 font-bold">Event</th>
                    <th className="px-5 py-4 font-bold">Constituency</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Schedule</th>
                    <th className="px-5 py-4 font-bold">Votes</th>
                    <th className="px-5 py-4 font-bold">Turnout</th>
                    <th className="px-5 py-4 font-bold">Candidate results</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {politicalResultsLoading && <tr><td colSpan={7} className="px-5 py-16 text-center text-white/50"><LoaderCircle className="mx-auto mb-3 h-6 w-6 animate-spin text-primary" />Loading political results…</td></tr>}
                  {!politicalResultsLoading && !politicalResultsError && politicalResults.map((event) => (
                    <tr key={event.eventID} className="align-top transition hover:bg-white/[0.025]">
                      <td className="max-w-64 px-5 py-4">
                        <p className="font-semibold text-white">{event.title}</p>
                        <p className="mt-1 break-all font-mono text-[10px] text-white/40">{event.eventID}</p>
                      </td>
                      <td className="px-5 py-4 text-white/70">{[event.constituency, event.state].filter(Boolean).join(", ") || "—"}</td>
                      <td className="px-5 py-4"><span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs capitalize text-white/75">{event.status || "—"}</span></td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs leading-5 text-white/60"><span className="block">Starts: {formatDate(event.startsAt)}</span><span className="block">Ends: {formatDate(event.endsAt)}</span></td>
                      <td className="px-5 py-4 font-semibold text-white">{event.totalVotes.toLocaleString()}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-white/70"><span className="block">{event.turnoutPct.toFixed(2)}%</span><span className="mt-1 block text-xs text-white/40">{event.eligibleVotersInArea.toLocaleString()} eligible</span></td>
                      <td className="min-w-72 px-5 py-4">
                        {event.candidateResults.length ? (
                          <div className="space-y-2">
                            {event.candidateResults.map((candidate) => (
                              <div key={candidate.candidateID} className="flex items-start justify-between gap-4">
                                <span className="min-w-0"><span className="block font-medium text-white/85">{candidate.name}</span><span className="block text-xs text-white/45">{candidate.partyName}</span></span>
                                <span className="shrink-0 text-right text-white/70">{candidate.votes.toLocaleString()} <span className="text-xs text-white/40">({candidate.percentage.toFixed(2)}%)</span></span>
                              </div>
                            ))}
                          </div>
                        ) : <span className="text-white/40">No candidates</span>}
                      </td>
                    </tr>
                  ))}
                  {!politicalResultsLoading && !politicalResultsError && politicalResults.length === 0 && <tr><td colSpan={7} className="px-5 py-16 text-center text-white/45">No political events found.</td></tr>}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 text-sm text-white/50">
              <span>Showing {politicalResultsTotal ? politicalResultsPage * pageSize + 1 : 0}–{Math.min((politicalResultsPage + 1) * pageSize, politicalResultsTotal)} of {politicalResultsTotal.toLocaleString()}</span>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Previous political results page" onClick={() => setPoliticalResultsPage((value) => Math.max(0, value - 1))} disabled={politicalResultsPage === 0 || politicalResultsLoading} className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
                <span className="min-w-20 text-center text-xs">Page {politicalResultsPage + 1} of {politicalResultsPageCount}</span>
                <button type="button" aria-label="Next political results page" onClick={() => setPoliticalResultsPage((value) => Math.min(politicalResultsPageCount - 1, value + 1))} disabled={politicalResultsPage >= politicalResultsPageCount - 1 || politicalResultsLoading} className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          </section>
        )}

        {adminAction && actionTarget && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/85 px-4 py-6 backdrop-blur-xl" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeAdminAction()}>
            <section role="dialog" aria-modal="true" aria-labelledby="admin-action-title" className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#071126] p-6 shadow-2xl sm:p-8">
              <button type="button" onClick={closeAdminAction} disabled={actionLoading || previewLoading} aria-label="Close action preview" className="absolute right-5 top-5 rounded-full border border-white/10 p-2 text-white/55 hover:text-white disabled:opacity-40"><X className="h-4 w-4" /></button>
              <p className="text-xs font-bold uppercase tracking-[.25em] text-primary">{adminAction === "revoke" ? "Admin action" : "Server-generated preview"}</p>
              <h2 id="admin-action-title" className="mt-2 font-display text-2xl font-black">
                {adminAction === "delete" ? "Delete account and related records" : adminAction === "revoke" ? "Revoke premium access" : "Grant premium access"}
              </h2>
              <p className="mt-2 text-sm text-white/55">{displayName(actionTarget)} · <span className="font-mono">{actionTarget.personID}</span></p>

              {adminAction === "premium" && (
                <label className="mt-5 block text-sm text-white/70">
                  Grant duration
                  <select value={premiumDuration} onChange={(event) => void refreshPremiumPreview(Number(event.target.value) as 30 | 90 | 365)} className={`${inputClass} mt-2`}>
                    <option value={30}>30 days</option>
                    <option value={90}>90 days</option>
                    <option value={365}>365 days</option>
                  </select>
                </label>
              )}

              {adminAction !== "revoke" && <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
                {previewLoading ? (
                  <div className="flex items-center gap-3 py-5 text-sm text-white/55"><LoaderCircle className="h-5 w-5 animate-spin text-primary" />Loading preview from the server…</div>
                ) : preview ? (
                  <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-5 text-white/75">{JSON.stringify(preview, null, 2)}</pre>
                ) : (
                  <p className="py-5 text-sm text-white/45">Preview could not be loaded. No changes have been made.</p>
                )}
              </div>}

              {adminAction === "delete" && (preview as AdminDeletePreview | null)?.canDelete === false && (
                <p className="mt-4 rounded-xl border border-red-300/20 bg-red-300/5 p-3 text-sm text-red-200">
                  The server marked this deletion as blocked. Review the preview and resolve its blockers; this account cannot be deleted now.
                </p>
              )}

              <label className="mt-5 block text-sm text-white/70">
                Type the exact personID to confirm
                <input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" spellCheck={false} className={`${inputClass} mt-2 font-mono`} placeholder={actionTarget.personID} />
              </label>
              <p className="mt-2 text-xs leading-5 text-white/45">
                {adminAction === "delete"
                  ? "Deletion is permanent. The server validates this confirmation and verifies cleanup."
                  : adminAction === "revoke"
                    ? "This will immediately disable premium access for this account."
                    : `This will grant ${premiumDuration} days of premium access to this standard account.`}
              </p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeAdminAction} disabled={actionLoading || previewLoading} className="btn-outline px-6 py-3 text-xs">Cancel</button>
                <button type="button" onClick={() => void confirmAdminAction()} disabled={actionLoading || previewLoading || (adminAction !== "revoke" && !preview) || confirmation.trim() !== actionTarget.personID || (adminAction === "delete" && (preview as AdminDeletePreview).canDelete === false)} className={`flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40 ${adminAction === "delete" || adminAction === "revoke" ? "bg-red-400 text-[#170b12] hover:bg-red-300" : "bg-amber-200 text-[#171207] hover:bg-amber-100"}`}>
                  {actionLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {adminAction === "delete" ? "Confirm deletion" : adminAction === "revoke" ? "Confirm revocation" : "Confirm premium grant"}
                </button>
              </div>
              {actionError && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-red-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{actionError}</p>}
            </section>
          </div>
        )}

        {resetTarget && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/85 px-4 py-6 backdrop-blur-xl" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeReset()}>
            <section role="dialog" aria-modal="true" aria-labelledby="password-reset-title" className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#071126] p-6 shadow-2xl sm:p-8">
              <button type="button" onClick={closeReset} disabled={actionLoading} aria-label="Close password reset" className="absolute right-5 top-5 text-white/50 hover:text-white">×</button>
              <p className="text-xs font-bold uppercase tracking-[.25em] text-primary">Account recovery</p>
              <h2 id="password-reset-title" className="mt-2 font-display text-2xl font-black">Reset password</h2>
              <p className="mt-2 text-sm text-white/55">{displayName(resetTarget)} · {resetTarget.email}</p>
              <div className="mt-6 rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm leading-6 text-white/70">
                The reset code is sent to the account owner. Ask them to provide it; this page never retrieves or displays the code.
              </div>
              {!otpSent ? (
                <button type="button" onClick={() => void sendOtp()} disabled={actionLoading} className="btn-primary mt-6 flex w-full items-center justify-center gap-2 py-4 disabled:opacity-50">
                  {actionLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}Send owner email code
                </button>
              ) : (
                <div className="mt-6 space-y-4">
                  <label className="block text-sm text-white/70">Owner-provided 6-digit code<input autoComplete="one-time-code" inputMode="numeric" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} className={`${inputClass} mt-2`} /></label>
                  <label className="block text-sm text-white/70">New password<input type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={`${inputClass} mt-2`} /></label>
                  <label className="block text-sm text-white/70">Confirm new password<input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={`${inputClass} mt-2`} /></label>
                  <button type="button" onClick={() => void completeReset()} disabled={actionLoading} className="btn-primary flex w-full items-center justify-center gap-2 py-4 disabled:opacity-50">
                    {actionLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}Confirm password reset
                  </button>
                  <button type="button" onClick={() => { setOtpSent(false); setOtp(""); setActionNotice(""); setActionError(""); }} disabled={actionLoading} className="flex w-full items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white disabled:opacity-40"><ArrowLeft className="h-4 w-4" />Request another code</button>
                </div>
              )}
              {actionError && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-red-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{actionError}</p>}
              {actionNotice && <p role="status" className="mt-4 text-sm text-emerald-300">{actionNotice}</p>}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
