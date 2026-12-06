import { AlertCircle, ArrowLeft, CheckCircle2, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { FormEvent, ReactNode, useState } from "react";
import {
  AdminActionEventResponse,
  AdminMfaChallenge,
  ApiError,
  getStoredUser,
  requestAdminMfaChallenge,
  verifyAdminMfa,
} from "../config/auth";

type BuildPayloadResult<T> = { payload: T } | { error: string };

type AdminSurveyActionPageProps<T extends { eventID: string }> = {
  title: string;
  subtitle: string;
  warning: string;
  buildPayload: () => BuildPayloadResult<T>;
  summarizePayload: (payload: T) => string;
  createEvent: (payload: T) => Promise<AdminActionEventResponse>;
  children: ReactNode;
};

const inputClass = "w-full rounded-xl border border-white/10 bg-[#071126] px-4 py-3 text-white outline-none transition focus:border-primary disabled:opacity-50";

export function AdminSurveyActionField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  help,
  required,
  maxLength,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  help?: string;
  required?: boolean;
  maxLength?: number;
  inputMode?: "text" | "numeric" | "decimal" | "email" | "tel" | "url" | "search";
}) {
  return (
    <label className="block space-y-2 text-sm text-white/75">
      <span>{label}{required ? <span className="text-red-300"> *</span> : null}</span>
      {help ? <span className="block text-xs leading-5 text-white/45">{help}</span> : null}
      <input
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        className={inputClass}
      />
    </label>
  );
}

export function AdminSurveyActionTextarea({
  label,
  value,
  onChange,
  placeholder,
  help,
  rows = 4,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  help?: string;
  rows?: number;
  maxLength?: number;
}) {
  return (
    <label className="block space-y-2 text-sm text-white/75">
      <span>{label}</span>
      {help ? <span className="block text-xs leading-5 text-white/45">{help}</span> : null}
      <textarea
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className={`${inputClass} resize-y`}
      />
    </label>
  );
}

export function AdminSurveyActionSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold text-white">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function AdminSurveyActionPage<T extends { eventID: string }>({
  title,
  subtitle,
  warning,
  buildPayload,
  summarizePayload,
  createEvent,
  children,
}: AdminSurveyActionPageProps<T>) {
  const admin = getStoredUser();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<"challenge" | "verify" | "create" | null>(null);
  const [pendingPayload, setPendingPayload] = useState<T | null>(null);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [challenge, setChallenge] = useState<AdminMfaChallenge | null>(null);
  const [otp, setOtp] = useState("");
  const [mfaError, setMfaError] = useState("");
  const [mfaResending, setMfaResending] = useState(false);

  const startReview = () => {
    if (busy) return;
    setError("");
    setNotice("");
    const result = buildPayload();
    if (!("payload" in result)) {
      setError(result.error);
      return;
    }
    setPendingPayload(result.payload);
    setConfirmationOpen(true);
  };

  const sendChallenge = async () => {
    if (!pendingPayload || busy) return;
    setBusy("challenge");
    setError("");
    setMfaError("");
    try {
      setChallenge(await requestAdminMfaChallenge());
      setOtp("");
      setConfirmationOpen(false);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not send admin verification code.");
      setPendingPayload(null);
      setConfirmationOpen(false);
    } finally {
      setBusy(null);
    }
  };

  const resendChallenge = async () => {
    if (mfaResending) return;
    setMfaResending(true);
    setMfaError("");
    try {
      setChallenge(await requestAdminMfaChallenge());
      setOtp("");
    } catch (requestError) {
      setMfaError(requestError instanceof Error ? requestError.message : "Could not send a new verification code.");
    } finally {
      setMfaResending(false);
    }
  };

  const submitWithMfa = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pendingPayload || !challenge || !/^\d{6}$/.test(otp) || busy) return;
    setBusy("verify");
    setMfaError("");
    try {
      await verifyAdminMfa(challenge.challengeID, otp);
    } catch (verificationError) {
      setMfaError(verificationError instanceof Error ? verificationError.message : "Admin verification failed.");
      setBusy(null);
      return;
    }

    setChallenge(null);
    setBusy("create");
    try {
      const response = await createEvent(pendingPayload);
      const createdEventID = response.processed?.[0]?.eventID;
      if (!response.success || !createdEventID) {
        throw new Error("The API did not confirm event creation.");
      }
      setNotice(`Event created successfully. Event ID: ${createdEventID}`);
      setPendingPayload(null);
      setOtp("");
    } catch (createError) {
      const isMfaExpired = createError instanceof ApiError && createError.status === 403;
      setError(
        isMfaExpired
          ? "The API rejected this action. Request a new admin verification code and try again."
          : createError instanceof Error
            ? createError.message
            : "Unable to create the event."
      );
      setPendingPayload(null);
      setOtp("");
    } finally {
      setBusy(null);
    }
  };

  const cancelConfirmation = () => {
    if (busy) return;
    setConfirmationOpen(false);
    setPendingPayload(null);
  };

  const cancelMfa = () => {
    if (busy || mfaResending) return;
    setChallenge(null);
    setPendingPayload(null);
    setOtp("");
    setMfaError("");
  };

  if (admin?.role !== "system_admin") {
    return (
      <main className="min-h-screen bg-background px-5 py-16 text-white">
        <section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-2xl">
          <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-5 font-display text-3xl font-bold">Admin access required</h1>
          <p className="mt-3 text-sm leading-6 text-white/60">Sign in with a system-admin account. The API independently enforces admin authorization and fresh MFA.</p>
          <a href="/" className="btn-primary mt-7 inline-flex px-7 py-4">Back to sign in</a>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 pb-14 pt-8 text-white sm:px-7 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 flex items-start gap-4 border-b border-white/10 pb-6">
          <a href="/admin/users" aria-label="Back to admin users" className="rounded-xl border border-white/10 p-3 text-white/65 transition hover:border-primary/40 hover:text-white">
            <ArrowLeft className="h-5 w-5" />
          </a>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.25em] text-primary">Admin actions</p>
            <h1 className="mt-1 font-display text-3xl font-black sm:text-4xl">{title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-white/60">{subtitle}</p>
          </div>
        </header>

        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300/25 bg-amber-300/[0.06] p-4 text-sm leading-6 text-amber-100/85">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" />
          <p>{warning}</p>
        </div>

        {error && <p role="alert" className="mb-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">{error}</p>}
        {notice && <p role="status" className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/5 p-4 text-sm text-emerald-200"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{notice}</p>}

        <form onSubmit={(event) => { event.preventDefault(); startReview(); }} className="space-y-5">
          <fieldset disabled={busy !== null} className="space-y-5 disabled:opacity-75">
            {children}
          </fieldset>
          <button type="submit" disabled={busy !== null} className="btn-primary flex w-full items-center justify-center gap-2 px-6 py-4 text-sm disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
            {busy === "challenge" ? "Sending verification code…" : busy === "verify" ? "Verifying admin…" : busy === "create" ? "Creating event…" : "Review event details"}
          </button>
        </form>

        {confirmationOpen && pendingPayload && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/85 px-4 py-6 backdrop-blur-xl" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && cancelConfirmation()}>
            <section role="dialog" aria-modal="true" aria-labelledby="event-confirm-title" className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#071126] p-6 shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-amber-200">Live event confirmation</p>
                  <h2 id="event-confirm-title" className="mt-2 font-display text-2xl font-black">Review before creating</h2>
                </div>
                <button type="button" onClick={cancelConfirmation} disabled={busy !== null} aria-label="Cancel event creation" className="rounded-lg border border-white/10 p-2 text-white/60 hover:text-white disabled:opacity-40"><X className="h-4 w-4" /></button>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-white/70">{summarizePayload(pendingPayload)}</p>
              <p className="mt-4 text-xs leading-5 text-white/45">Creating an event can make it visible to eligible users. A fresh email OTP is required and the API will verify your admin access.</p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={cancelConfirmation} disabled={busy !== null} className="btn-outline px-5 py-3 text-xs">Cancel</button>
                <button type="button" onClick={() => void sendChallenge()} disabled={busy !== null} className="btn-primary flex items-center justify-center gap-2 px-5 py-3 text-xs disabled:opacity-50">
                  {busy === "challenge" && <LoaderCircle className="h-4 w-4 animate-spin" />}
                  Continue to fresh OTP
                </button>
              </div>
            </section>
          </div>
        )}

        {challenge && pendingPayload && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/85 px-4 py-6 backdrop-blur-xl" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && cancelMfa()}>
            <section role="dialog" aria-modal="true" aria-labelledby="event-mfa-title" className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#071126] p-6 shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Fresh admin verification</p>
                  <h2 id="event-mfa-title" className="mt-2 font-display text-2xl font-black">Enter the email code</h2>
                  <p className="mt-2 text-sm leading-6 text-white/60">A six-digit code was sent to {challenge.email}.</p>
                </div>
                <button type="button" onClick={cancelMfa} disabled={busy !== null || mfaResending} aria-label="Cancel verification" className="rounded-lg border border-white/10 p-2 text-white/60 hover:text-white disabled:opacity-40"><X className="h-4 w-4" /></button>
              </div>
              <form onSubmit={(event) => void submitWithMfa(event)} className="mt-5 space-y-4">
                <input
                  autoFocus
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  className={inputClass}
                  placeholder="Six-digit code"
                  aria-label="Admin email verification code"
                />
                {mfaError && <p role="alert" className="text-sm text-red-200">{mfaError}</p>}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <button type="button" onClick={() => void resendChallenge()} disabled={busy !== null || mfaResending} className="btn-outline flex items-center justify-center gap-2 px-4 py-3 text-xs disabled:opacity-50">
                    {mfaResending && <LoaderCircle className="h-4 w-4 animate-spin" />}Send new code
                  </button>
                  <div className="flex gap-3">
                    <button type="button" onClick={cancelMfa} disabled={busy !== null || mfaResending} className="btn-outline px-4 py-3 text-xs">Cancel</button>
                    <button type="submit" disabled={busy !== null || otp.length !== 6} className="btn-primary flex items-center gap-2 px-5 py-3 text-xs disabled:opacity-50">
                      {(busy === "verify" || busy === "create") && <LoaderCircle className="h-4 w-4 animate-spin" />}
                      {busy === "create" ? "Creating…" : "Verify and create"}
                    </button>
                  </div>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
