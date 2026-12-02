import React, { useCallback, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import ScratchLogo from './ScratchLogo';
import lampWithGenie from '../assets/lamp-with-genie-photoroom.webp';

const wordRevealDelays = [0.6, 1.1, 1.6, 2.3, 2.8, 3.3];

interface LandingEntranceProps {
  onEnter: () => void;
  onSkip: () => void;
}

const LandingEntrance: React.FC<LandingEntranceProps> = ({ onEnter, onSkip }) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioReadyRef = useRef(false);
  const playedWordsRef = useRef(new Set<number>());

  const playWordSound = useCallback((wordIndex: number) => {
    if (playedWordsRef.current.has(wordIndex)) return;
    const audioContext = audioContextRef.current;
    if (!audioReadyRef.current || !audioContext || audioContext.state !== 'running') return;

    playedWordsRef.current.add(wordIndex);

    const now = audioContext.currentTime;
    const chordProgression = [
      [196, 246.94, 293.66, 392],
      [146.83, 220, 293.66, 369.99],
      [164.81, 246.94, 329.63, 392],
      [130.81, 196, 261.63, 329.63],
      [196, 246.94, 293.66, 392],
      [146.83, 220, 293.66, 369.99],
    ];

    chordProgression[wordIndex].forEach((frequency) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 1.21);

      const overtone = audioContext.createOscillator();
      const overtoneGain = audioContext.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(frequency * 2, now);
      overtoneGain.gain.setValueAtTime(0.0001, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.008, now + 0.03);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      overtone.connect(overtoneGain);
      overtoneGain.connect(audioContext.destination);
      overtone.start(now);
      overtone.stop(now + 0.66);
    });
  }, []);

  const resumeAudio = useCallback(() => {
    const audioContext = audioContextRef.current;
    if (!audioContext || audioContext.state === 'closed') return;
    if (audioContext.state === 'running') {
      audioReadyRef.current = true;
      return;
    }

    void audioContext.resume().then(() => {
      if (audioContextRef.current === audioContext && audioContext.state === 'running') {
        audioReadyRef.current = true;
      }
    }).catch((error: unknown) => {
      console.error('Could not resume landing music:', error);
    });
  }, []);

  useEffect(() => {
    let audioContext: AudioContext | null = null;
    const handleAudioUnlock = () => resumeAudio();
    window.addEventListener('pointerdown', handleAudioUnlock, true);
    window.addEventListener('keydown', handleAudioUnlock, true);

    const AudioContextConstructor = window.AudioContext;
    if (AudioContextConstructor) {
      audioContext = new AudioContextConstructor();
      audioContextRef.current = audioContext;
      audioReadyRef.current = audioContext.state === 'running';
      if (!audioReadyRef.current) {
        resumeAudio();
      }
    }

    const timers = wordRevealDelays.map((delay, wordIndex) =>
      window.setTimeout(() => playWordSound(wordIndex), delay * 1000)
    );

    return () => {
      window.removeEventListener('pointerdown', handleAudioUnlock, true);
      window.removeEventListener('keydown', handleAudioUnlock, true);
      timers.forEach(window.clearTimeout);
      audioReadyRef.current = false;
      if (audioContext && audioContextRef.current === audioContext) {
        audioContextRef.current = null;
      }
      if (audioContext && audioContext.state !== 'closed') {
        void audioContext.close().catch((error: unknown) => {
          console.error('Could not close landing music audio context:', error);
        });
      }
    };
  }, [playWordSound, resumeAudio]);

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
                        delay: wordRevealDelays[wordIndex] + (charIndex * 0.05),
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
                        delay: wordRevealDelays[wordIndex + 3] + (charIndex * 0.08),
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
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-center text-xs font-semibold tracking-wide text-white/80"
        >
          <span className="font-black text-primary">1,000+</span> community members
        </motion.p>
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
