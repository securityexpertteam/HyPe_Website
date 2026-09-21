import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, LoaderCircle, X } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { resetPasswordWithOtp, startPasswordReset } from "../config/auth";

type PasswordResetModalProps = { isOpen: boolean; onClose: () => void; onBackToSignIn: () => void };
const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-primary";

export default function PasswordResetModal({ isOpen, onClose, onBackToSignIn }: PasswordResetModalProps) {
  const [step, setStep] = useState<"request" | "verify" | "done">("request");
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [identifier, setIdentifier] = useState("");
  const [resolvedEmail, setResolvedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const close = () => { if (!loading) { setStep("request"); setMessage(""); onClose(); } };
  const sendOtp = async () => {
    setLoading(true); setMessage("");
    try { const result = await startPasswordReset(identifier.trim()); setResolvedEmail(result.email || (method === "email" ? identifier.trim() : "")); setStep("verify"); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Unable to send the reset code."); }
    setLoading(false);
  };
  const reset = async () => {
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{10,}$/.test(newPassword)) { setMessage("Password must be 10+ characters with uppercase, lowercase, number, and symbol."); return; }
    if (newPassword !== confirmPassword) { setMessage("Passwords do not match."); return; }
    setLoading(true); setMessage("");
    try { await resetPasswordWithOtp({ email: resolvedEmail, otp, newPassword, confirmPassword }); setStep("done"); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Unable to reset your password."); }
    setLoading(false);
  };

  return createPortal(<AnimatePresence>{isOpen && <motion.div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/85 px-4 py-6 backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.div className="relative w-full max-w-md rounded-[2rem] border border-white/10 bg-[#071126] p-6 shadow-2xl md:p-8" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><button type="button" onClick={close} className="absolute right-5 top-5 rounded-full border border-white/10 p-2 text-white/60 hover:text-white" aria-label="Close password reset"><X className="h-5 w-5" /></button>{step === "done" ? <div className="py-8 text-center"><Check className="mx-auto h-14 w-14 text-primary" /><h2 className="mt-4 font-display text-3xl font-black text-white">Password updated</h2><p className="mt-2 text-sm text-white/60">You can now sign in with your new password.</p><button type="button" onClick={onBackToSignIn} className="btn-primary mt-7 w-full py-4">Back to sign in</button></div> : <><p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-primary">Account recovery</p><h2 className="font-display text-3xl font-black text-white">Reset your password</h2><p className="mt-2 text-sm text-white/60">{step === "request" ? "We will send a verification code to your account." : `Enter the code sent to ${resolvedEmail || "your registered email"}.`}</p>{step === "request" ? <div className="mt-6 space-y-4"><div className="grid grid-cols-2 rounded-xl border border-white/10 bg-white/5 p-1 text-xs font-bold uppercase tracking-widest"><button type="button" onClick={() => setMethod("email")} className={`rounded-lg py-3 ${method === "email" ? "bg-white text-background" : "text-white/60"}`}>Email</button><button type="button" onClick={() => setMethod("phone")} className={`rounded-lg py-3 ${method === "phone" ? "bg-white text-background" : "text-white/60"}`}>Phone</button></div><input autoFocus type={method === "email" ? "email" : "tel"} value={identifier} onChange={(e) => setIdentifier(e.target.value)} className={inputClass} placeholder={method === "email" ? "Email address" : "+91 9876543210"} /><button type="button" onClick={sendOtp} disabled={loading || !identifier.trim()} className="btn-primary flex w-full items-center justify-center gap-3 py-4 disabled:opacity-60">{loading && <LoaderCircle className="h-5 w-5 animate-spin" />}Send OTP</button></div> : <div className="mt-6 space-y-4"><input autoFocus inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} className={inputClass} placeholder="Enter OTP" /><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} placeholder="New password" /><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputClass} placeholder="Confirm new password" /><button type="button" onClick={reset} disabled={loading} className="btn-primary flex w-full items-center justify-center gap-3 py-4 disabled:opacity-60">{loading && <LoaderCircle className="h-5 w-5 animate-spin" />}Update password</button><button type="button" onClick={() => setStep("request")} className="btn-outline flex w-full items-center justify-center gap-2 py-3 text-xs"><ArrowLeft className="h-4 w-4" />Use another account</button></div>}{message && <p role="alert" className="mt-4 text-sm text-red-300">{message}</p>}</>}</motion.div></motion.div>}</AnimatePresence>, document.body);
}