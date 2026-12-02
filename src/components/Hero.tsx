import { motion, useScroll, useTransform, useSpring } from "motion/react";
import { useRef, useState, useEffect } from "react";
import genieLatest from "../assets/Genie Latest.webp";
import DownloadAppLink from "./DownloadAppLink";
import WaitlistModal from "./WaitlistModal";

export default function Hero() {
  const targetRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"],
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 40,
        y: (e.clientY / window.innerHeight - 0.5) * 40,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const springX = useSpring(0, { stiffness: 100, damping: 30 });
  const springY = useSpring(0, { stiffness: 100, damping: 30 });

  useEffect(() => {
    springX.set(mousePos.x);
    springY.set(mousePos.y);
  }, [mousePos.x, mousePos.y, springX, springY]);

  const opacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);

  const rotateY = useTransform(springX, [-20, 20], [-15, 15]);
  const rotateX = useTransform(springY, [-20, 20], [15, -15]);

  const characterImage = genieLatest;

  return (
    <section id="home" ref={targetRef} className="relative min-h-screen flex items-center justify-center pt-32 pb-40 overflow-hidden scroll-mt-20">
      {/* Background Main Scene - Layer 0 */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#ffffff0a_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/90 to-transparent" />
      </div>

      <div className="container mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
           initial={{ x: -100, opacity: 0 }}
           animate={{ x: 0, opacity: 1 }}
           transition={{ duration: 0.8, ease: "easeOut" }}
           className="relative z-30 space-y-8 flex flex-col items-center lg:items-center"
        >


          <h1 className="flex flex-col gap-0 items-center text-center text-xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-7xl font-display font-black leading-tight tracking-[-0.05em] px-4">
            <div className="overflow-visible relative py-2 mb-2">
              <motion.span 
                initial={{ y: "100%", opacity: 0, letterSpacing: "0.1em", filter: "blur(20px)" }}
                animate={{ y: 0, opacity: 1, letterSpacing: "-0.01em", filter: "blur(0px)" }}
                transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
                className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-white/80 to-white/40 relative z-10 font-bold"
              >
                Give Your Life HyPe
              </motion.span>
            </div>
            
            <div className="overflow-visible py-1">
              <motion.span 
                initial={{ scale: 0.5, opacity: 0, letterSpacing: "1.5em" }}
                animate={{ scale: 1, opacity: 1, letterSpacing: "0.6em" }}
                transition={{ duration: 2.2, delay: 0.6, ease: "easeOut" }}
                className="block text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-primary font-serif italic text-2xl md:text-4xl lg:text-5xl lowercase mb-6"
              >
                with
              </motion.span>
            </div>

            <div className="relative group flex flex-col items-center gap-2">
              <div className="flex flex-wrap justify-center items-center gap-x-[0.2em] md:gap-x-[0.4em]">
                {["HyPe", "Genie", "AI"].map((word, i) => (
                  <div key={i} className="relative overflow-visible">
                    <motion.span 
                      initial={{ 
                        y: "150%", 
                        rotateX: -110,
                        opacity: 0,
                        filter: "blur(20px)",
                        scale: 0.8
                      }}
                      animate={{ 
                        y: 0, 
                        rotateX: 0,
                        opacity: 1,
                        filter: "blur(0px)",
                        scale: 1
                      }}
                      transition={{ 
                        duration: 1.5, 
                        delay: 1.2 + (i * 0.15), 
                        ease: [0.22, 1, 0.36, 1]
                      }}
                      className={`block relative z-10 select-none font-black tracking-[-0.05em] py-2 ${
                        word === "HyPe" ? "hype-text" : 
                        word === "Genie" ? "genie-text" : 
                        "ai-text"
                      }`}
                    >
                      {word}
                    </motion.span>
                  </div>
                ))}
              </div>
              
              <div className="relative overflow-visible pb-6">
                <motion.span 
                  initial={{ y: 50, opacity: 0, scale: 0.5 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{ 
                    duration: 1.2, 
                    delay: 2.2, 
                    ease: "easeOut"
                  }}
                  className="block text-white italic opacity-40 font-light text-2xl md:text-4xl tracking-[0.2em] uppercase"
                >
                  Today
                </motion.span>
              </div>
            </div>
          </h1>
          
          <p className="text-lg md:text-xl text-white/70 mb-10 leading-relaxed font-sans max-w-md mx-auto text-center px-6">
           The ultimate AI companion designed to optimize your health, wealth, and professional growth with precision.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-6 pt-4 w-full px-8 sm:px-0">
            <DownloadAppLink className="btn-primary px-8 py-4 md:px-10 md:py-5 text-base md:text-lg w-full sm:w-auto text-center">
              Download App
            </DownloadAppLink>
            
            <WaitlistModal className="btn-outline px-8 py-4 md:px-10 md:py-5 text-base md:text-lg w-full sm:w-auto">
              Join Waitlist
            </WaitlistModal>
          </div>
        </motion.div>

          <div className="relative flex justify-center items-center h-[400px] md:h-[650px] mt-16 lg:mt-20 xl:mt-16">
          {/* Character Parallax - Layer 2 */}
          <motion.div 
            style={{ 
              x: springX,
              rotateY: rotateY,
              rotateX: rotateX
            }}
            className="relative z-60 w-full max-w-sm md:max-w-lg h-full"
          >
            <motion.div
              animate={{ 
                y: [0, -30, 0],
                rotateZ: [0, 2, 0, -2, 0]
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="relative w-full h-full"
            >
               <img 
                 src={characterImage} 
                 alt="HyPe Genie AI genie mascot illustration"
                 fetchPriority="high"
                 className="w-full h-full object-contain filter brightness-110 contrast-110 saturate-125"
                 onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/600x600/020617/00D1FF?text=Genie+AI' }}
               />
               
               {/* Float Ring Glow Effect */}
               <div className="absolute inset-0 rounded-full bg-primary/10 blur-[100px] animate-pulse -z-10" />
            </motion.div>
          </motion.div>
        </div>
      </div>


      {/* Global Magic Particles Overlay */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * 100 + "%", 
              y: Math.random() * 100 + "%",
              opacity: 0 
            }}
            animate={{ 
              y: [null, "-10%"],
              opacity: [0, 0.4, 0],
              scale: [0, 1.2, 0]
            }}
            transition={{
              duration: 10 + Math.random() * 10,
              repeat: Infinity,
              delay: Math.random() * 20,
              ease: "linear"
            }}
            className="absolute w-1 h-1 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"
          />
        ))}
      </div>

      <div className="absolute bottom-10 left-0 right-0 z-20 flex justify-between items-end px-12 pointer-events-none">
        <div className="text-left hidden md:block">
           <div className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/30 mb-2">System Status</div>
           <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
              <span className="text-xs font-mono text-white/50">WISH_ENGINE_ONLINE</span>
           </div>
        </div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="flex gap-12 items-center pointer-events-auto"
        >
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-white/40">Launch Status</div>
            <div className="text-2xl font-display font-light text-primary">Coming Soon</div>
          </div>
          <div className="w-px h-10 bg-white/10 hidden sm:block"></div>
          <div className="text-right hidden sm:block">
            <div className="text-[10px] uppercase tracking-widest text-white/40">AI Performance</div>
            <div className="text-2xl font-display font-light text-secondary">99.8%</div>
          </div>
        </motion.div>
      </div>

      <motion.div 
        style={{ opacity }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 pointer-events-none"
      >
        <div className="w-px h-12 bg-gradient-to-b from-primary to-transparent" />
        <span className="text-[9px] font-bold tracking-[0.5em] text-primary uppercase">Explore</span>
      </motion.div>
    </section>
  );
}
