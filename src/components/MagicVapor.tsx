import { motion } from "motion/react";

export default function MagicVapor() {
  return (
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 pointer-events-none">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 0, scale: 0.5, x: 0 }}
          animate={{ 
            opacity: [0, 0.4, 0],
            y: [-20, -250],
            scale: [0.5, 2, 3],
            x: [0, (i % 2 === 0 ? 30 : -30), (i % 2 === 0 ? -20 : 20)],
          }}
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            delay: i * 0.8,
            ease: "easeOut"
          }}
          className={`absolute bottom-0 left-0 w-24 h-24 blur-[40px] rounded-full ${
            i % 2 === 0 ? "bg-primary/20" : "bg-secondary/20"
          }`}
        />
      ))}
    </div>
  );
}
