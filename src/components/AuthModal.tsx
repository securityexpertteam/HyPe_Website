import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LoaderCircle, X } from "lucide-react";
import { FormEvent, ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  AuthUser,
  checkEmailExists,
  checkPhoneAvailability,
  completeSignup,
  sendEmailOtp,
  sendPhoneOtp,
  signIn,
  verifyEmailOtp,
  verifyPhoneOtp,
} from "../config/auth";

type AuthMode = "signin" | "signup";
type AuthModalProps = { mode: AuthMode | null; onClose: () => void; onSuccess: (user: AuthUser) => void; onForgotPassword?: () => void };
type SignupForm = {
  name: string;
  phone: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  occupation: string;
  skills: string[];
  hobbies: string[];
  email: string;
  password: string;
  governanceRules: string[];
  location?: { latitude: number; longitude: number };
};

const initialSignup: SignupForm = {
  name: "", phone: "", gender: "", birthDate: "", birthTime: "", birthPlace: "", occupation: "",
  skills: [], hobbies: [], email: "", password: "", governanceRules: [],
};
const skillOptions = ["Communication", "Leadership", "Technology", "Finance", "Design", "Research"];
const hobbyOptions = ["Reading", "Gaming", "Sports", "Music", "Cooking", "Traveling", "Photography", "Yoga"];
const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-primary";

export default function AuthModal({ mode, onClose, onSuccess, onForgotPassword }: AuthModalProps) {
  const [activeMode, setActiveMode] = useState<AuthMode>(mode || "signin");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<SignupForm>(initialSignup);
  const [signinForm, setSigninForm] = useState({ email: "", password: "" });
  const [otp, setOtp] = useState("");
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (mode) {
      setActiveMode(mode);
      setStep(0);
      setMessage("");
      setStatus("idle");
    }
  }, [mode]);

  if (!mode) return null;
  const update = <K extends keyof SignupForm>(key: K, value: SignupForm[K]) => setForm((current) => ({ ...current, [key]: value }));
  const toggle = (key: "skills" | "hobbies" | "governanceRules", value: string) => update(key, form[key].includes(value) ? form[key].filter((item) => item !== value) : [...form[key], value]);
  const passwordValid = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{10,}$/.test(form.password);

  const run = async (action: () => Promise<void>) => {
    setStatus("loading"); setMessage("");
    try { await action(); } catch (error) { setStatus("error"); const errorMessage = error instanceof Error ? error.message : "Something went wrong. Please try again."; setMessage(errorMessage); if (activeMode === "signin") window.alert(errorMessage); }
    setStatus("idle");
  };
  const submitSignin = (event: FormEvent) => { event.preventDefault(); void run(async () => { onSuccess(await signIn(signinForm.email.trim(), signinForm.password)); onClose(); }); };
  const checkPhone = () => void run(async () => { const result = await checkPhoneAvailability(form.phone.trim()); if (result.exists) throw new Error("This phone number is already registered. Please sign in instead."); if (result.realtimePhoneOtpEnabled) { await sendPhoneOtp(form.phone.trim()); setPhoneOtpSent(true); } else setPhoneVerified(true); });
  const verifyPhone = () => void run(async () => { await verifyPhoneOtp(form.phone.trim(), otp); setPhoneVerified(true); setPhoneOtpSent(false); setOtp(""); });
  const sendEmail = () => void run(async () => { if (await checkEmailExists(form.email.trim())) throw new Error("This email is already registered. Please sign in instead."); await sendEmailOtp(form.email.trim()); setEmailOtpSent(true); });
  const verifyEmail = () => void run(async () => { await verifyEmailOtp(form.email.trim(), otp); setEmailVerified(true); setEmailOtpSent(false); setOtp(""); });
  const requestLocation = () => void run(async () => { if (!navigator.geolocation) throw new Error("Location is not available in this browser."); await new Promise<void>((resolve, reject) => navigator.geolocation.getCurrentPosition((position) => { update("location", { latitude: position.coords.latitude, longitude: position.coords.longitude }); resolve(); }, () => reject(new Error("Please allow location to continue onboarding.")))); });
  const finish = () => void run(async () => { const [firstName, ...lastParts] = form.name.trim().split(/\s+/); const user = await completeSignup({ firstName, lastName: lastParts.join(" ") || firstName, email: form.email.trim(), password: form.password, phone: form.phone.trim(), gender: form.gender, occupation: form.occupation, skills: form.skills, hobbies: form.hobbies, governanceRules: form.governanceRules, defaultCurrency: "INR", dateOfBirth: form.birthDate || undefined, birthTime: form.birthTime || undefined, birthPlace: form.birthPlace || undefined, contextData: { source: "website", deviceType: "web", location: form.location } }); onSuccess(user); onClose(); });

  const canContinue = () => {
    if (step === 0) return form.name.trim().length >= 2;
    if (step === 1) return form.phone.trim().length >= 8 && phoneVerified;
    if (step === 2) return Boolean(form.gender);
    if (step === 3) return Boolean(form.birthDate && form.birthTime && form.birthPlace);
    if (step === 4) return form.occupation.trim().length > 1;
    if (step === 5) return form.skills.length > 0;
    if (step === 6) return form.hobbies.length > 0;
    if (step === 7) return emailVerified;
    if (step === 8) return passwordValid;
    if (step === 9) return form.governanceRules.length > 0 && Boolean(form.location);
    return false;
  };
  const next = () => { setMessage(""); if (!canContinue()) { setMessage(step === 1 ? "Check and verify your phone number first." : step === 7 ? "Verify your email before continuing." : "Please complete this question to continue."); return; } setStep(step + 1); };

  const questions = [
    { title: "What should I call you?", content: <input autoFocus value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClass} placeholder="Your name" /> },
    { title: "What's your phone number?", content: <><input autoFocus type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} placeholder="+91..." /><button type="button" onClick={checkPhone} className="btn-outline mt-3 w-full py-3 text-xs">{phoneVerified ? "Phone verified" : "Check phone"}</button>{phoneOtpSent && <div className="mt-3 flex gap-2"><input inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} className={inputClass} placeholder="6-digit code" /><button type="button" onClick={verifyPhone} className="btn-primary shrink-0 px-4 py-3 text-xs">Verify</button></div>}</> },
    { title: "What's your gender?", content: <select value={form.gender} onChange={(e) => update("gender", e.target.value)} className={inputClass}><option value="">Select one</option><option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option></select> },
    { title: "Share your date and time of birth", content: <div className="grid gap-3 sm:grid-cols-3"><input type="date" value={form.birthDate} onChange={(e) => update("birthDate", e.target.value)} className={inputClass} /><input type="time" value={form.birthTime} onChange={(e) => update("birthTime", e.target.value)} className={inputClass} /><input value={form.birthPlace} onChange={(e) => update("birthPlace", e.target.value)} className={inputClass} placeholder="Birth place" /></div> },
    { title: "What do you do for a living?", content: <input autoFocus value={form.occupation} onChange={(e) => update("occupation", e.target.value)} className={inputClass} placeholder="Student, designer, founder..." /> },
    { title: "Select your skills", content: <ChoiceGroup options={skillOptions} values={form.skills} onToggle={(value) => toggle("skills", value)} /> },
    { title: "What are your hobbies or interests?", content: <ChoiceGroup options={hobbyOptions} values={form.hobbies} onToggle={(value) => toggle("hobbies", value)} /> },
    { title: "Great! What's your email?", content: <><input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={inputClass} placeholder="your@email.com" /><button type="button" onClick={sendEmail} className="btn-outline mt-3 w-full py-3 text-xs">{emailOtpSent ? "Code sent" : "Send verification code"}</button>{emailOtpSent && <div className="mt-3 flex gap-2"><input inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} className={inputClass} placeholder="6-digit code" /><button type="button" onClick={verifyEmail} className="btn-primary shrink-0 px-4 py-3 text-xs">Verify</button></div>}</> },
    { title: "Set a password for email login", content: <><input type={showPassword ? "text" : "password"} value={form.password} onChange={(e) => update("password", e.target.value)} className={inputClass} placeholder="Create a strong password" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="mt-2 text-xs text-white/50">{showPassword ? <EyeOff className="inline h-4 w-4" /> : <Eye className="inline h-4 w-4" />} Show password</button><p className="mt-2 text-xs text-white/40">10+ characters with uppercase, lowercase, number, and symbol.</p></> },
    { title: "Review your privacy preferences", content: <><ChoiceGroup options={["Privacy first", "Explain recommendations", "Ask before sharing data", "Keep my data secure"]} values={form.governanceRules} onToggle={(value) => toggle("governanceRules", value)} /><button type="button" onClick={requestLocation} className="btn-outline mt-4 w-full py-3 text-xs">{form.location ? "Location enabled" : "Enable location"}</button><label className="mt-4 flex gap-3 text-sm text-white/70"><input required type="checkbox" className="mt-1 accent-primary" />I agree to the privacy policy and account terms.</label></> },
  ];
  const heading = activeMode === "signin" ? "Welcome back" : questions[step].title;

  return createPortal(<AnimatePresence><motion.div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/85 px-4 py-6 backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}><motion.div className="relative max-h-full w-full max-w-xl overflow-y-auto rounded-[2rem] border border-white/10 bg-[#071126] p-6 shadow-2xl md:p-8" initial={{ y: 24, scale: .96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }}><button type="button" onClick={onClose} className="absolute right-5 top-5 rounded-full border border-white/10 p-2 text-white/60 hover:text-white" aria-label="Close"><X className="h-5 w-5" /></button><p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-primary">HyPe Genie AI</p><h2 className="font-display text-3xl font-black text-white">{heading}</h2><p className="mt-2 text-sm text-white/60">{activeMode === "signin" ? "Sign in to manage your HyPe experience." : `Question ${step + 1} of ${questions.length}`}</p>{activeMode === "signin" ? <form onSubmit={submitSignin} className="mt-6 space-y-4"><input required type="email" value={signinForm.email} onChange={(e) => setSigninForm({ ...signinForm, email: e.target.value })} className={inputClass} placeholder="Email address" /><input required type="password" value={signinForm.password} onChange={(e) => setSigninForm({ ...signinForm, password: e.target.value })} className={inputClass} placeholder="Password" /><button type="button" onClick={onForgotPassword} className="text-left text-xs text-primary hover:underline">Forgot password?</button><ActionButton loading={status === "loading"}>Sign in</ActionButton></form> : <div className="mt-6"><div className="mb-6 flex gap-1">{questions.map((_, index) => <div key={index} className={`h-1 flex-1 rounded-full ${index <= step ? "bg-primary" : "bg-white/10"}`} />)}</div>{questions[step].content}{message && <p role="alert" className="mt-4 text-sm text-red-300">{message}</p>}<div className="mt-6 flex gap-3">{step > 0 && <button type="button" onClick={() => { setStep(step - 1); setMessage(""); }} className="btn-outline flex items-center gap-2 px-5 py-3 text-xs"><ArrowLeft className="h-4 w-4" />Back</button>}{step < questions.length - 1 ? <button type="button" onClick={next} className="btn-primary ml-auto flex items-center gap-2 px-5 py-3 text-xs">Continue<ArrowRight className="h-4 w-4" /></button> : <button type="button" disabled={status === "loading"} onClick={finish} className="btn-primary ml-auto flex items-center gap-2 px-5 py-3 text-xs disabled:opacity-60">{status === "loading" && <LoaderCircle className="h-4 w-4 animate-spin" />}Create account<Check className="h-4 w-4" /></button>}</div></div>}</motion.div></motion.div></AnimatePresence>, document.body);
}

function ChoiceGroup({ options, values, onToggle }: { options: string[]; values: string[]; onToggle: (value: string) => void }) { return <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{options.map((option) => <button key={option} type="button" onClick={() => onToggle(option)} className={`rounded-xl border px-3 py-3 text-left text-xs ${values.includes(option) ? "border-primary bg-primary/15 text-white" : "border-white/10 bg-white/5 text-white/60"}`}>{values.includes(option) && <Check className="mr-1 inline h-3.5 w-3.5 text-primary" />}{option}</button>)}</div>; }
function ActionButton({ loading, children }: { loading: boolean; children: ReactNode }) { return <button type="submit" disabled={loading} className="btn-primary flex w-full items-center justify-center gap-3 py-4 disabled:opacity-60">{loading && <LoaderCircle className="h-5 w-5 animate-spin" />}{children}</button>; }