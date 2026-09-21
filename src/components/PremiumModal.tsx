import { AnimatePresence, motion } from "motion/react";
import { Check, Crown, LoaderCircle, X } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { createSubscriptionPaymentLink, getSubscriptionPlans } from "../config/auth";

type PremiumModalProps = { isOpen: boolean; onClose: () => void };
type Plan = { id: "monthly" | "quarterly" | "yearly"; label: string; amountInr: number; perks?: string[] };

export default function PremiumModal({ isOpen, onClose }: PremiumModalProps) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Plan["id"]>("yearly");
  const [message, setMessage] = useState("");

  useEffect(() => { if (isOpen) getSubscriptionPlans().then((result) => setPlans(result.plans || [])).catch((error) => setMessage(error instanceof Error ? error.message : "Unable to load plans.")); }, [isOpen]);

  const checkout = async () => {
    setLoading(true); setMessage("");
    try {
      const result = await createSubscriptionPaymentLink(selected);
      const url = result.paymentLink?.short_url;
      if (!url) throw new Error("The payment link was not returned by the subscription service.");
      window.location.assign(url);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to start checkout."); setLoading(false); }
  };

  return createPortalIfOpen(isOpen, <AnimatePresence><motion.div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/85 px-4 py-6 backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}><motion.div className="relative max-h-full w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-white/10 bg-[#071126] p-6 shadow-2xl md:p-8" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><button type="button" onClick={onClose} className="absolute right-5 top-5 rounded-full border border-white/10 p-2 text-white/60 hover:text-white" aria-label="Close premium plans"><X className="h-5 w-5" /></button><div className="pr-10"><p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-primary"><Crown className="h-4 w-4" /> Premium access</p><h2 className="font-display text-3xl font-black text-white">Choose your membership</h2><p className="mt-2 text-sm text-white/60">Secure checkout is handled by Razorpay.</p></div><div className="mt-7 grid gap-4 md:grid-cols-3">{plans.map((plan) => <button key={plan.id} type="button" onClick={() => setSelected(plan.id)} className={`rounded-2xl border p-5 text-left transition ${selected === plan.id ? "border-primary bg-primary/10" : "border-white/10 bg-white/5 hover:border-white/30"}`}><p className="text-sm font-bold text-white">{plan.label}</p><p className="mt-2 font-display text-3xl font-black text-white">₹{plan.amountInr}</p><ul className="mt-4 space-y-2 text-xs leading-relaxed text-white/60">{(plan.perks || []).slice(0, 3).map((perk) => <li key={perk} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{perk}</li>)}</ul></button>)}</div>{message && <p role="alert" className="mt-5 text-sm text-red-300">{message}</p>}<button type="button" onClick={checkout} disabled={loading || !plans.length} className="btn-primary mt-7 flex w-full items-center justify-center gap-3 py-4 disabled:opacity-60">{loading && <LoaderCircle className="h-5 w-5 animate-spin" />}Continue to secure checkout</button></motion.div></motion.div></AnimatePresence>);
}

const createPortalIfOpen = (isOpen: boolean, content: ReactNode) => isOpen ? createPortal(content, document.body) : null;
