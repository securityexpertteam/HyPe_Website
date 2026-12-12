import { motion, AnimatePresence } from "motion/react";
import { Download, Menu, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import genieLogo from "../assets/Genie Logo.webp";
import DownloadAppLink from "./DownloadAppLink";
import WaitlistModal from "./WaitlistModal";
import AuthModal from "./AuthModal";
import PremiumModal from "./PremiumModal";
import PasswordResetModal from "./PasswordResetModal";
import { ApiError, AuthUser, getCurrentUserProfile, getStoredUser, signOut } from "../config/auth";

const isPremiumActive = (user: AuthUser | null) => {
  if (user?.subscriptionStatus !== "active") return false;
  if (!user.subscriptionValidUntil) return true;
  const validUntil = new Date(user.subscriptionValidUntil).getTime();
  return Number.isFinite(validUntil) && validUntil >= Date.now();
};

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [authChecking, setAuthChecking] = useState(() => Boolean(getStoredUser()));
  const [authMode, setAuthMode] = useState<"signin" | "signup" | null>(null);
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const userID = user?.personID || user?.id;
  const isAdmin = user?.role === "system_admin";
  const premiumActive = isPremiumActive(user);

  useEffect(() => {
    if (!userID) {
      setAuthChecking(false);
      return;
    }
    let active = true;
    let refreshInFlight = false;
    const refreshUser = async () => {
      if (refreshInFlight) return;
      refreshInFlight = true;
      setAuthChecking(true);
      try {
        const latestUser = await getCurrentUserProfile();
        if (!active) return;
        localStorage.setItem("hype_auth_user", JSON.stringify(latestUser));
        setUser(latestUser);
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          signOut();
          setUser(null);
        } else {
          console.warn("[Navbar] Could not refresh the signed-in user:", error);
        }
      } finally {
        refreshInFlight = false;
        if (active) setAuthChecking(false);
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void refreshUser();
    };
    void refreshUser();
    window.addEventListener("focus", onVisibilityChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      window.removeEventListener("focus", onVisibilityChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [userID]);

  const handleAuthSuccess = (signedInUser: AuthUser) => {
    setUser(signedInUser);
    if (signedInUser.role === "system_admin") {
      window.location.assign("/admin/users");
    }
  };

  return (
    <>
    <motion.nav 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-xl border-b border-white/10 transition-all"
    >
      <div className="flex items-center justify-between px-6 md:px-12 py-3 mx-auto max-w-7xl">
        <div className="flex items-center gap-3">
          <motion.a 
            href="#home"
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-4 transition-all"
          >
            <div className="h-14 md:h-20">
              <img src={genieLogo} alt="HyPe Genie AI" className="h-full w-auto object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
            </div>
          </motion.a>
        </div>

        <div className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-widest font-bold text-white/80">
          <a href="#home" className="hover:text-primary transition-colors hover:scale-105">Home</a>
          <a href="#features" className="hover:text-primary transition-colors hover:scale-105">Features</a>
          <a href="#ecosystem" className="hover:text-primary transition-colors hover:scale-105">Ecosystem</a>
          <a href="#faq" className="hover:text-primary transition-colors hover:scale-105">FAQ</a>
          <a href="#security" className="hover:text-primary transition-colors hover:scale-105">Security</a>
        </div>

          <div className="hidden items-center gap-3 lg:flex">
            {authChecking ? <span className="px-4 py-3 text-xs text-white/50">Checking session…</span> : user ? <>{isAdmin ? <a href="/admin/users" className="btn-primary flex items-center gap-2 px-5 py-3 text-xs"><ShieldCheck className="h-4 w-4" />Admin users</a> : premiumActive ? <span className="btn-outline px-5 py-3 text-xs text-emerald-200">Premium active</span> : <button type="button" onClick={() => setPremiumOpen(true)} className="btn-primary px-5 py-3 text-xs">Become premium</button>}<button type="button" onClick={() => { signOut(); setUser(null); }} className="btn-outline px-4 py-3 text-xs">Sign out</button></> : <><button type="button" onClick={() => setAuthMode("signin")} className="btn-outline px-4 py-3 text-xs">Sign in</button><button type="button" onClick={() => setAuthMode("signup")} className="btn-primary px-5 py-3 text-xs">Sign up</button><WaitlistModal className="btn-outline px-4 py-3 text-xs">Join Waitlist</WaitlistModal></>}
        </div>

        <button 
          className="lg:hidden text-white p-2"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-background border-b border-white/10 overflow-hidden"
          >
            <div className="flex flex-col gap-6 p-8 md:p-10 text-sm md:text-base uppercase tracking-widest font-bold items-center text-center">
              <a href="#home" onClick={() => setIsOpen(false)} className="hover:text-primary transition-colors py-2 w-full active:bg-white/5 rounded-lg">Home</a>
              <a href="#features" onClick={() => setIsOpen(false)} className="hover:text-primary transition-colors py-2 w-full active:bg-white/5 rounded-lg">Features</a>
              <a href="#ecosystem" onClick={() => setIsOpen(false)} className="hover:text-primary transition-colors py-2 w-full active:bg-white/5 rounded-lg">Ecosystem</a>
              <a href="#faq" onClick={() => setIsOpen(false)} className="hover:text-primary transition-colors py-2 w-full active:bg-white/5 rounded-lg">FAQ</a>
              <a href="#security" onClick={() => setIsOpen(false)} className="hover:text-primary transition-colors py-2 w-full active:bg-white/5 rounded-lg">Security</a>
              <div className="grid w-full gap-3 pt-4">
                {authChecking ? <span className="py-4 text-sm text-white/50">Checking session…</span> : user ? <>{isAdmin ? <a href="/admin/users" onClick={() => setIsOpen(false)} className="btn-primary flex items-center justify-center gap-2 py-4 text-sm"><ShieldCheck className="h-4 w-4" />Admin users</a> : premiumActive ? <span className="btn-outline py-4 text-center text-sm text-emerald-200">Premium active</span> : <button type="button" onClick={() => { setPremiumOpen(true); setIsOpen(false); }} className="btn-primary py-4 text-sm">Become premium</button>}<button type="button" onClick={() => { signOut(); setUser(null); setIsOpen(false); }} className="btn-outline py-4 text-sm">Sign out</button></> : <><button type="button" onClick={() => { setAuthMode("signin"); setIsOpen(false); }} className="btn-outline py-4 text-sm">Sign in</button><button type="button" onClick={() => { setAuthMode("signup"); setIsOpen(false); }} className="btn-primary py-4 text-sm">Sign up</button><WaitlistModal className="btn-outline py-4 text-sm" onOpen={() => setIsOpen(false)}>Join Waitlist</WaitlistModal></>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
    <DownloadAppLink className="fixed inset-x-4 bottom-4 z-[45] mx-auto flex min-h-12 w-fit max-w-[calc(100vw-2rem)] items-center justify-center gap-2 rounded-full border border-white/20 bg-primary px-6 py-3 text-xs font-black uppercase tracking-widest text-[#03111d] shadow-[0_8px_30px_rgba(0,209,255,.35)] [padding-bottom:calc(.75rem+env(safe-area-inset-bottom))] lg:hidden">
      <Download className="h-4 w-4" />
      Download app
    </DownloadAppLink>
      <AuthModal mode={authMode} onClose={() => setAuthMode(null)} onSuccess={handleAuthSuccess} onForgotPassword={() => { setAuthMode(null); setResetOpen(true); }} />
      <PasswordResetModal isOpen={resetOpen} onClose={() => setResetOpen(false)} onBackToSignIn={() => { setResetOpen(false); setAuthMode("signin"); }} />
      {!isAdmin && <PremiumModal isOpen={premiumOpen} onClose={() => setPremiumOpen(false)} />}
    </>
  );
}
