import { UsersRound } from "lucide-react";
import { motion } from "motion/react";

export default function CommunityProof() {
  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="relative overflow-hidden py-20 md:py-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute right-1/4 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-secondary/10 blur-[120px]" />
      </div>

      <div className="container relative z-10 mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="glass-card relative mx-auto max-w-5xl overflow-hidden rounded-[36px] border border-primary/20 p-8 text-center shadow-[0_0_60px_rgba(0,209,255,0.08)] md:p-14"
        >
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.2, 0.45, 0.2], scale: [1, 1.12, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-secondary/20 blur-[100px]"
          />

          <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
            <motion.div
              animate={{ y: [0, -5, 0], rotate: [0, 3, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary"
            >
              <UsersRound className="h-7 w-7" aria-hidden="true" />
            </motion.div>

            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-primary">
              A growing community
            </p>
            <motion.h2
              id="community-heading"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="font-display text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-6xl"
            >
              <span className="block bg-gradient-to-r from-primary via-white to-secondary bg-clip-text text-5xl text-transparent sm:text-6xl md:text-7xl">
                1,000+
              </span>
              <span className="mt-2 block">
                members have already <span className="genie-text">HyPed their lives</span>
              </span>
            </motion.h2>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/60 md:text-base">
              Bring health, finances, personal growth, and business into one privacy-first companion.
            </p>

            <a
              href="#security"
              className="btn-outline mt-8 inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-bold"
            >
              Explore HyPe Genie AI
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
