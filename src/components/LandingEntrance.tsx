import React from 'react';
import { motion } from 'motion/react';
import ScratchLogo from './ScratchLogo';
import lampWithGenie from '../assets/lamp-with-genie-photoroom.png';

interface LandingEntranceProps {
  onEnter: () => void;
  onSkip: () => void;
}

const LandingEntrance: React.FC<LandingEntranceProps> = ({ onEnter, onSkip }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="fixed inset-0 z-[120] bg-background flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Animated Background Gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-secondary/10 blur-[120px] rounded-full animate-pulse delay-1000" />
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="relative z-10 flex flex-col items-center gap-6 md:gap-12"
      >
        <div className="flex flex-col items-center gap-4 md:gap-8">
          <div className="flex flex-col items-center gap-2 md:gap-4">
            <motion.h2 
              className="text-white text-3xl md:text-5xl lg:text-6xl font-black tracking-[0.1em] md:tracking-[0.2em] uppercase text-center flex flex-wrap justify-center items-center gap-x-[0.2em] md:gap-x-[0.3em]"
            >
              {["YOU", "DREAM", "IT.."].map((word, wordIndex) => (
                <span key={wordIndex} className="flex overflow-visible">
                  {word.split("").map((char, charIndex) => (
                    <motion.span
                      key={charIndex}
                      initial={{ 
                        y: 50, 
                        opacity: 0, 
                        scale: 0.8,
                        filter: "blur(15px)", 
                        rotateX: -90 
                      }}
                      animate={{ 
                        y: 0, 
                        opacity: 0.8, 
                        scale: 1,
                        filter: "blur(0px)", 
                        rotateX: 0 
                      }}
                      transition={{ 
                        duration: 1, 
                        delay: 0.6 + (wordIndex * 0.3) + (charIndex * 0.05), 
                        ease: "easeOut" 
                      }}
                      className="inline-block transform-gpu py-2"
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
              ))}
            </motion.h2>
            <motion.h2 
              className="text-3xl md:text-5xl lg:text-6xl font-black tracking-[-0.02em] text-center px-4 flex flex-wrap justify-center items-center gap-x-[0.2em] md:gap-x-[0.3em]"
            >
              {["WE", "HyPe", "IT.."].map((word, wordIndex) => (
                <span key={wordIndex} className="flex overflow-visible">
                  {word.split("").map((char, charIndex) => (
                    <motion.span
                      key={charIndex}
                      initial={{ 
                        y: 100, 
                        opacity: 0, 
                        scale: 0.5,
                        filter: "blur(20px)", 
                        rotateX: -120,
                        rotateY: 20
                      }}
                      animate={{ 
                        y: 0, 
                        opacity: 1, 
                        scale: 1,
                        filter: "blur(0px)", 
                        rotateX: 0,
                        rotateY: 0
                      }}
                      transition={{ 
                        duration: 1.2, 
                        delay: 1.8 + (wordIndex * 0.4) + (charIndex * 0.08), 
                        ease: [0.16, 1, 0.3, 1] 
                      }}
                      className="hype-text inline-block transform-gpu py-2 drop-shadow-[0_0_20px_rgba(0,255,170,0.5)]"
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
              ))}
            </motion.h2>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6 md:gap-12">
          <ScratchLogo 
            logoSrc={lampWithGenie} 
            onComplete={onEnter} 
            size={200}
            threshold={15}
          />
          <div className="text-center px-4">
            <p className="text-white/60 text-[10px] md:text-sm font-display font-medium uppercase tracking-[0.1em] md:tracking-[0.3em] animate-pulse">
              Click on the Lamp to Awaken the Genie
            </p>
          </div>
        </div>

        <p className="max-w-[280px] text-center text-white/40 text-xs font-sans leading-relaxed">
          Unleash the power of high-performance AI designed for elite growth.
        </p>
      </motion.div>
      <button
        type="button"
        onClick={onSkip}
        className="absolute bottom-4 right-4 z-20 rounded-full border border-white/20 bg-black/50 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-lg backdrop-blur-md transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-primary"
      >
        Skip intro
      </button>
    </motion.div>
  );
};

export default LandingEntrance;
