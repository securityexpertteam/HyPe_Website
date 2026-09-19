import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect } from "react";
import { User, Briefcase, CheckCircle2, Sparkles } from "lucide-react";
import magicalLogo from "../assets/magical-logo.png";
import personalInterfaceImage from "../assets/Hype-Geni-User-Login.jpg";
import businessInterfaceImage from "../assets/Hype-for-business.jpg";

export default function SwitchSection() {
  const [mode, setMode] = useState<"personal" | "business">("personal");

  // Preload images for instant switching
  useEffect(() => {
    const images = [
      personalInterfaceImage,
      businessInterfaceImage
    ];
    images.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  return (
    <section id="ecosystem" className="py-32 relative overflow-hidden scroll-mt-20">
      <AnimatePresence>
        <motion.div
           key={mode}
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           transition={{ duration: 0.4 }}
           className={`absolute inset-0 transition-colors duration-500 ${
             mode === "personal" ? "bg-primary/5" : "bg-secondary/5"
           }`}
        />
      </AnimatePresence>

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col items-center">
          <h2 className="text-3xl md:text-5xl font-display font-black text-center mb-12 flex flex-col md:flex-row items-center justify-center gap-4 tracking-[-0.05em]">
            <div className="flex items-center gap-4">
              <img src={magicalLogo} className="w-12 md:w-16 h-12 md:h-16 object-contain animate-pulse-slow" alt="" />
              One Assistant,
            </div>
            <div className="flex items-center gap-4">
               <span className={mode === "personal" ? "hype-text" : "genie-text"}>Dual Worlds</span>
               <img src={magicalLogo} className="w-12 md:w-16 h-12 md:h-16 object-contain animate-pulse-slow" alt="" />
            </div>
          </h2>

          {/* 3D Toggle */}
          <div className="flex flex-col gap-3 mb-20 items-center">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40">Interface Mode</span>
            <div className="flex bg-black/40 p-1.5 rounded-full border border-white/10 backdrop-blur-xl">
              <button
                onClick={() => setMode("personal")}
                className={`px-8 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                  mode === "personal" 
                    ? "bg-primary text-[#050b1f]" 
                    : "text-white opacity-40 hover:opacity-100"
                }`}
              >
                Personal
              </button>
              <button
                onClick={() => setMode("business")}
                className={`px-8 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                  mode === "business" 
                    ? "bg-secondary text-white" 
                    : "text-white opacity-40 hover:opacity-100"
                }`}
              >
                Business
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
             <motion.div
               key={mode + "-content"}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.3 }}
               className="order-2 lg:order-1"
             >
                <h3 className="text-3xl font-display font-bold mb-8 transition-colors duration-300">
                  {mode === "personal" ? "Life, Optimized." : "Business, Accelerated."}
                </h3>
                <ul className="space-y-6">
                   {(mode === "personal" ? [
                     "Manage your heartbeat and your health stats in real-time.",
                     "Intelligent budget tracking with HyPe Genie AI.",
                     "Social commitment management and reminders.",
                     "Personal growth journey and smart habit formation."
                   ] : [
                     "Order tracking and inventory management interface.",
                     "Performance analytics and growth heatmaps.",
                     "AI-powered customer service automation.",
                     "Secure business profile and financial scaling tools."
                   ]).map((item, i) => (
                     <motion.li 
                       key={i}
                       initial={{ opacity: 0, x: -10 }}
                       animate={{ opacity: 1, x: 0 }}
                       transition={{ delay: i * 0.05, duration: 0.3 }}
                       className="flex items-center gap-4 text-white/70"
                     >
                       <CheckCircle2 className={`w-6 h-6 flex-shrink-0 transition-colors duration-300 ${mode === "personal" ? "text-primary" : "text-secondary"}`} />
                       <span className="text-lg">{item}</span>
                     </motion.li>
                   ))}
                </ul>
             </motion.div>

             <div className="order-1 lg:order-2 flex justify-center">
                <div className="relative w-full max-w-sm aspect-[9/16] rounded-[3rem] border-[12px] border-white/5 bg-background shadow-2xl overflow-hidden">
                   <div className="absolute inset-0 overflow-hidden">
                     <AnimatePresence initial={false}>
                       <motion.img
                         key={mode}
                         src={mode === "personal" ? personalInterfaceImage : businessInterfaceImage}
                         initial={{ opacity: 0 }}
                         animate={{ opacity: 1 }}
                         exit={{ opacity: 0 }}
                         transition={{ duration: 0.3, ease: "easeOut" }}
                         className="absolute inset-0 w-full h-full object-cover"
                         onError={(e) => { 
                           (e.target as HTMLImageElement).src = mode === 'personal' 
                             ? 'https://placehold.co/600x1200/020617/00E5FF?text=Personal+Interface' 
                             : 'https://placehold.co/600x1200/020617/9333EA?text=Business+Interface'
                         }}
                       />
                     </AnimatePresence>
                     <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60 pointer-events-none" />
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </section>
  );
}
