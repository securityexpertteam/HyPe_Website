import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, LoaderCircle, Mail, Phone, UserRound, X } from "lucide-react";
import { FormEvent, ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { waitlistUrl } from "../config/api";

type WaitlistModalProps = {
  children: ReactNode;
  className?: string;
  onOpen?: () => void;
};

type FormState = {
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  gender: string;
  premiumInterest: boolean;
  consent: boolean;
};

const initialForm: FormState = {
  fullName: "",
  email: "",
  countryCode: "+1",
  phone: "",
  gender: "",
  premiumInterest: false,
  consent: false,
};

const countryCodes = [
  ["+1", "🇺🇸🇨🇦", "US / Canada"], ["+7", "🇷🇺🇰🇿", "Russia / Kazakhstan"], ["+20", "🇪🇬", "Egypt"], ["+27", "🇿🇦", "South Africa"],
  ["+30", "🇬🇷", "Greece"], ["+31", "🇳🇱", "Netherlands"], ["+32", "🇧🇪", "Belgium"], ["+33", "🇫🇷", "France"],
  ["+34", "🇪🇸", "Spain"], ["+39", "🇮🇹", "Italy"], ["+44", "🇬🇧", "United Kingdom"], ["+49", "🇩🇪", "Germany"],
  ["+52", "🇲🇽", "Mexico"], ["+55", "🇧🇷", "Brazil"], ["+60", "🇲🇾", "Malaysia"], ["+61", "🇦🇺", "Australia"],
  ["+62", "🇮🇩", "Indonesia"], ["+81", "🇯🇵", "Japan"], ["+82", "🇰🇷", "South Korea"],
  ["+86", "🇨🇳", "China"], ["+90", "🇹🇷", "Turkey"], ["+91", "🇮🇳", "India"], ["+92", "🇵🇰", "Pakistan"],
  ["+93", "🇦🇫", "Afghanistan"], ["+94", "🇱🇰", "Sri Lanka"], ["+95", "🇲🇲", "Myanmar"], ["+971", "🇦🇪", "UAE"],
  ["+972", "🇮🇱", "Israel"], ["+974", "🇶🇦", "Qatar"], ["+966", "🇸🇦", "Saudi Arabia"], ["+977", "🇳🇵", "Nepal"],
  ["+880", "🇧🇩", "Bangladesh"], ["+234", "🇳🇬", "Nigeria"], ["+254", "🇰🇪", "Kenya"], ["+256", "🇺🇬", "Uganda"],
] as const;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const getPhoneDigits = (phone: string) => phone.replace(/\D/g, "");
const flagCodesByDialCode: Record<string, string[]> = {
  "+1": ["us", "ca"], "+7": ["ru", "kz"], "+20": ["eg"], "+27": ["za"], "+30": ["gr"], "+31": ["nl"],
  "+32": ["be"], "+33": ["fr"], "+34": ["es"], "+39": ["it"], "+44": ["gb"], "+49": ["de"],
  "+52": ["mx"], "+55": ["br"], "+60": ["my"], "+61": ["au"], "+62": ["id"], "+81": ["jp"],
  "+82": ["kr"], "+86": ["cn"], "+90": ["tr"], "+91": ["in"], "+92": ["pk"], "+93": ["af"],
  "+94": ["lk"], "+95": ["mm"], "+971": ["ae"], "+972": ["il"], "+974": ["qa"], "+966": ["sa"],
  "+977": ["np"], "+880": ["bd"], "+234": ["ng"], "+254": ["ke"], "+256": ["ug"],
};

export default function WaitlistModal({ children, className = "", onOpen }: WaitlistModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const phoneDigits = getPhoneDigits(form.phone);
  const isFormValid = form.fullName.trim().length >= 2 && emailPattern.test(form.email.trim()) && phoneDigits.length >= 6 && phoneDigits.length <= 14 && form.consent;
  const selectedCountry = countryCodes.find(([code]) => code === form.countryCode) || countryCodes[0];
  const selectedCountryFlags = flagCodesByDialCode[selectedCountry[0]] || [];

  const flagUrl = (countryCode: string) => `https://flagcdn.com/w20/${countryCode}.png`;

  const close = () => {
    if (status !== "submitting") {
      setIsOpen(false);
      setStatus("idle");
      setMessage("");
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch(waitlistUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, phone: phoneDigits }),
      });
      const responseText = await response.text();
      let result: { message?: string } = {};
      try {
        result = JSON.parse(responseText) as { message?: string };
      } catch {
        result = {};
      }

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("The waitlist service is unavailable here. Use Netlify Dev or the deployed Netlify site.");
        }
        throw new Error(result.message || "We could not add you to the waitlist.");
      }

      setStatus("success");
      setMessage(result.message || "You are on the list.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  };

  return (
    <>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={className}
        onClick={() => {
          onOpen?.();
          setIsOpen(true);
        }}
      >
        {children}
      </motion.button>

      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/85 px-4 py-6 backdrop-blur-xl"
              onMouseDown={(event) => event.target === event.currentTarget && close()}
            >
              <motion.div
                initial={{ y: 24, scale: 0.96, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                exit={{ y: 24, scale: 0.96, opacity: 0 }}
                className="relative max-h-full w-full max-w-xl overflow-y-auto rounded-[2rem] border border-white/10 bg-background p-6 shadow-2xl md:p-8"
              >
                <button type="button" onClick={close} className="absolute right-5 top-5 rounded-full border border-white/10 p-2 text-white/60 transition hover:text-white" aria-label="Close waitlist form">
                  <X className="h-5 w-5" />
                </button>

                {status === "success" ? (
                  <div className="py-10 text-center">
                    <CheckCircle2 className="mx-auto mb-5 h-14 w-14 text-primary" />
                    <h2 className="mb-3 font-display text-3xl font-black text-white">You are on the list.</h2>
                    <p className="mb-8 text-white/60">{message}</p>
                    <button type="button" onClick={close} className="btn-primary px-8 py-4">Done</button>
                  </div>
                ) : (
                  <>
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-primary">Early access</p>
                    <h2 className="mb-3 font-display text-3xl font-black text-white md:text-4xl">Join the waitlist</h2>
                    <p className="mb-7 max-w-md text-sm leading-relaxed text-white/60">Be first to hear when HyPe Genie AI opens its next access window.</p>

                    <form onSubmit={submit} className="space-y-4">
                      <label className="block text-sm text-white/70">
                        Full name
                        <span className="relative mt-2 block">
                          <UserRound className="absolute left-4 top-3.5 h-5 w-5 text-white/30" />
                          <input required minLength={2} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-white outline-none transition focus:border-primary" />
                        </span>
                      </label>
                      <label className="block text-sm text-white/70">
                        Email address
                        <span className="relative mt-2 block">
                          <Mail className="absolute left-4 top-3.5 h-5 w-5 text-white/30" />
                          <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-white outline-none transition focus:border-primary" />
                        </span>
                      </label>
                      <label className="block text-sm text-white/70">
                        Phone number
                        <span className="mt-2 flex gap-2">
                          <div className="relative w-36 shrink-0">
                            <button type="button" aria-haspopup="listbox" aria-expanded={isCountryOpen} onClick={() => setIsCountryOpen(!isCountryOpen)} className="flex h-full w-full items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 text-left text-sm text-white outline-none transition focus:border-primary">
                              <span className="flex min-w-0 items-center gap-1">
                                {selectedCountryFlags.map((flagCode) => <img key={flagCode} src={flagUrl(flagCode)} alt="" className="h-3 w-5 object-cover" />)}
                              </span>
                              <span className="truncate">{selectedCountry[0]}</span>
                              <span className="ml-auto text-white/50">&#9662;</span>
                            </button>
                            {isCountryOpen && (
                              <div role="listbox" className="absolute bottom-full left-0 z-20 mb-2 max-h-64 w-64 overflow-y-auto rounded-xl border border-white/20 bg-background p-1 shadow-2xl">
                                {countryCodes.map(([code, , country]) => {
                                  const flagCodes = flagCodesByDialCode[code] || [];
                                  return (
                                    <button key={code} type="button" role="option" aria-selected={form.countryCode === code} onClick={() => { setForm({ ...form, countryCode: code }); setIsCountryOpen(false); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs text-white transition hover:bg-white/10">
                                      <span className="flex w-10 gap-1">{flagCodes.map((flagCode) => <img key={flagCode} src={flagUrl(flagCode)} alt="" className="h-3 w-5 object-cover" />)}</span>
                                      <span className="w-10 font-semibold">{code}</span>
                                      <span className="truncate">{country}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                          <span className="relative block flex-1">
                          <Phone className="absolute left-4 top-3.5 h-5 w-5 text-white/30" />
                          <input required type="tel" inputMode="tel" minLength={6} maxLength={18} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-white outline-none transition focus:border-primary" />
                          </span>
                        </span>
                        {form.phone && (phoneDigits.length < 6 || phoneDigits.length > 14) && <span className="mt-1 block text-xs text-red-300">Enter 6 to 14 digits.</span>}
                      </label>
                      <label className="block text-sm text-white/70">
                        Gender (optional)
                        <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-primary">
                          <option value="">Prefer not to specify</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                        </select>
                      </label>
                      <label className="flex items-start gap-3 pt-1 text-sm leading-relaxed text-white/70">
                        <input type="checkbox" checked={form.premiumInterest} onChange={(event) => setForm({ ...form, premiumInterest: event.target.checked })} className="mt-1 h-4 w-4 accent-primary" />
                        <span>Would you like to be a premium user?</span>
                      </label>
                      <label className="flex items-start gap-3 pt-1 text-xs leading-relaxed text-white/50">
                        <input required type="checkbox" checked={form.consent} onChange={(event) => setForm({ ...form, consent: event.target.checked })} className="mt-0.5 h-4 w-4 accent-primary" />
                        <span>I agree to be contacted about HyPe Genie AI early access and accept the <a href="/privacy-policy" className="text-primary underline">Privacy Policy</a>.</span>
                      </label>
                      {message && <p role="alert" className="text-sm text-red-300">{message}</p>}
                      <button type="submit" disabled={status === "submitting" || !isFormValid} className="btn-primary flex w-full items-center justify-center gap-3 px-6 py-4 disabled:cursor-not-allowed disabled:opacity-60">
                        {status === "submitting" && <LoaderCircle className="h-5 w-5 animate-spin" />}
                        {status === "submitting" ? "Joining..." : "Join the waitlist"}
                      </button>
                    </form>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}