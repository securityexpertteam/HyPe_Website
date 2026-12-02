import { AnimatePresence, motion } from "motion/react";
import { Download, ShieldCheck, X } from "lucide-react";
import { ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { appDownloadUrl } from "../config/download";

type DownloadAppLinkProps = {
  children: ReactNode;
  className?: string;
  onOpen?: () => void;
};

export default function DownloadAppLink({
  children,
  className = "",
  onOpen,
}: DownloadAppLinkProps) {
  const [isOpen, setIsOpen] = useState(false);

  const openNotice = () => {
    onOpen?.();
    setIsOpen(true);
  };

  return (
    <>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={className}
        onClick={openNotice}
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
              className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto overscroll-contain bg-background/90 px-4 py-4 backdrop-blur-xl sm:items-center"
            >
              <motion.div
                initial={{ y: 24, scale: 0.96, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                exit={{ y: 24, scale: 0.96, opacity: 0 }}
                className="relative my-auto max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-[2rem] border border-white/10 bg-background p-6 shadow-2xl md:p-8"
              >
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="absolute right-5 top-5 rounded-full border border-white/10 p-2 text-white/60 transition hover:text-white"
                  aria-label="Close download notice"
                >
                  <X className="h-5 w-5" />
                </button>

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                <ShieldCheck className="h-7 w-7" />
              </div>

              <h3 className="mb-3 font-display text-2xl font-black tracking-tight text-white md:text-3xl">
                Download HyPe Genie AI
              </h3>
              <p className="mb-6 text-sm leading-relaxed text-white/60 md:text-base">
                Download the HyPe Genie AI APK from Google Drive. Google Drive may not scan APK files for viruses, so only install it if you have verified that it is the official build.
              </p>

              <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={appDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-4 py-4 text-center text-xs font-bold uppercase leading-tight tracking-wide sm:text-sm"
                >
                  <Download className="h-5 w-5 shrink-0" />
                  <span>Continue to Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="btn-outline flex min-h-14 w-full items-center justify-center rounded-full px-4 py-4 text-center text-xs font-bold uppercase leading-tight tracking-wide sm:text-sm"
                >
                  Cancel
                </button>
              </div>

              <div className="mb-6 space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left text-sm text-white/70">
                <p>1. Tap Continue to Download and download the APK from Google Drive.</p>
                <p>2. Before installing, verify that the APK is the official HyPe Genie AI build.</p>
                <p>3. Keep Google Play Protect enabled. Do not install the file if Play Protect warns you or you cannot verify its source.</p>
                <p>4. If Android requests permission to install from your browser or file manager, review the request and proceed only if you trust the APK.</p>
              </div>

              <p className="mb-6 text-xs leading-relaxed text-white/40">
                We recommend downloading HyPe Genie AI only from this page to make sure you receive the latest official app build.
              </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
