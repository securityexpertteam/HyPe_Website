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
  phone: string;
  premiumInterest: boolean;
  consent: boolean;
};

const initialForm: FormState = {
  fullName: "",
  email: "",
  phone: "",
  premiumInterest: false,
  consent: false,
};

export default function WaitlistModal({ children, className = "", onOpen }: WaitlistModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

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
        body: JSON.stringify(form),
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
                        <span className="relative mt-2 block">
                          <Phone className="absolute left-4 top-3.5 h-5 w-5 text-white/30" />
                          <input required type="tel" pattern="[+0-9() .-]{7,}" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-white outline-none transition focus:border-primary" />
                        </span>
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
                      <button type="submit" disabled={status === "submitting"} className="btn-primary flex w-full items-center justify-center gap-3 px-6 py-4 disabled:cursor-wait disabled:opacity-60">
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