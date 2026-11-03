import { AlertCircle, ArrowLeft, ChevronLeft, ChevronRight, Crown, KeyRound, LoaderCircle, LockKeyhole, RefreshCw, Search, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AdminUserRecord,
  getAdminUsers,
  getStoredUser,
  resetPasswordWithOtp,
  signOut,
  startPasswordReset,
} from "../config/auth";

const pageSize = 25;
const inputClass = "w-full rounded-xl border border-white/10 bg-[#071126] px-4 py-3 text-white outline-none transition focus:border-primary";
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])\S{10,}$/;

const displayName = (user: AdminUserRecord) =>
  `${user.firstName || ""} ${user.lastName || ""}`.trim() || "—";

const maskEmail = (email: string) => {
  const [name, domain] = email.split("@");
  return domain ? `${name.slice(0, 1)}***@${domain}` : "the registered email";
};

export default function AdminUsersPage() {
  const admin = getStoredUser();
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [resetTarget, setResetTarget] = useState<AdminUserRecord | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setUsers(await getAdminUsers());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadUsers(); }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return users;
    return users.filter((user) => [
      displayName(user),
      user.phone,
      user.email,
      user.role,
      user.personID,
    ].some((value) => String(value || "").toLocaleLowerCase().includes(query)));
  }, [search, users]);

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pageUsers = filteredUsers.slice(page * pageSize, (page + 1) * pageSize);

  useEffect(() => { setPage(0); }, [search]);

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

  const startIndex = filteredUsers.length ? page * pageSize + 1 : 0;
  const endIndex = Math.min((page + 1) * pageSize, filteredUsers.length);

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
            <button type="button" onClick={() => void loadUsers()} disabled={loading} className="btn-outline flex items-center gap-2 px-4 py-3 text-xs disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh
            </button>
            <button type="button" onClick={() => { signOut(); window.location.assign("/"); }} className="btn-outline px-4 py-3 text-xs">Sign out</button>
          </div>
        </header>

        <section className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">Accounts loaded</p>
            <p className="mt-2 font-display text-3xl font-bold">{loading ? "—" : users.length.toLocaleString()}</p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">Filtered results</p>
            <p className="mt-2 font-display text-3xl font-bold">{loading ? "—" : filteredUsers.length.toLocaleString()}</p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">Directory access</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-emerald-300"><ShieldCheck className="h-4 w-4" />API-protected admin route</p>
          </div>
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm leading-6 text-amber-100/80">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <p>Deletion and premium grants are unavailable: the existing API does not provide a safe deletion preview/full cleanup or an admin premium-grant endpoint.</p>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-white/70">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p>Database presence is shown only when the existing users API can confirm it. This API lists MongoDB users; Neo4j presence is not exposed here.</p>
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
                    <td className="px-5 py-4"><span className="text-emerald-300">Yes</span></td>
                    <td className="px-5 py-4 text-white/40" title="The current API does not expose graph-profile presence">Unknown</td>
                    <td className="px-5 py-4 font-mono text-xs text-white/55">{user.personID}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => beginReset(user)} disabled={!user.email} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-bold text-white/80 transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40">
                          <KeyRound className="h-3.5 w-3.5" />Reset password
                        </button>
                        <button type="button" disabled title="Unavailable: safe preview and complete cleanup are not supported by the current API." className="rounded-lg border border-white/5 p-2 text-white/25 disabled:cursor-not-allowed"><Trash2 className="h-4 w-4" /></button>
                        <button type="button" disabled title="Unavailable: the current API has no admin premium-grant endpoint." className="rounded-lg border border-white/5 p-2 text-white/25 disabled:cursor-not-allowed"><Crown className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && !error && pageUsers.length === 0 && <tr><td colSpan={8} className="px-5 py-16 text-center text-white/45">No users match this search.</td></tr>}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 text-sm text-white/50">
            <span>Showing {startIndex}–{endIndex} of {filteredUsers.length.toLocaleString()}</span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous page" onClick={() => setPage((value) => Math.max(0, value - 1))} disabled={page === 0 || loading} className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
              <span className="min-w-20 text-center text-xs">Page {page + 1} of {pageCount}</span>
              <button type="button" aria-label="Next page" onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} disabled={page >= pageCount - 1 || loading} className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </section>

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
