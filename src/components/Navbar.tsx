import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import genieLogo from "../assets/Genie Logo.png";
import DownloadAppLink from "./DownloadAppLink";
import WaitlistModal from "./WaitlistModal";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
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
              <img src={genieLogo} alt="Logo" className="h-full w-auto object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
            </div>
          </motion.a>
        </div>

        <div className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-widest font-bold text-white/80">
          <a href="#home" className="hover:text-primary transition-colors hover:scale-105">Home</a>
          <a href="#features" className="hover:text-primary transition-colors hover:scale-105">Features</a>
          <a href="#ecosystem" className="hover:text-primary transition-colors hover:scale-105">Ecosystem</a>
          <a href="#security" className="hover:text-primary transition-colors hover:scale-105">Security</a>
        </div>

        <div className="lg:block hidden">
           <WaitlistModal className="btn-primary py-3 px-6 text-xs inline-block">
             Join Waitlist
           </WaitlistModal>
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
              <a href="#security" onClick={() => setIsOpen(false)} className="hover:text-primary transition-colors py-2 w-full active:bg-white/5 rounded-lg">Security</a>
              <div className="w-full pt-4">
                <WaitlistModal
                  className="btn-primary block w-full py-5 text-sm uppercase"
                  onOpen={() => setIsOpen(false)}
                >
                  Join Waitlist
                </WaitlistModal>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
