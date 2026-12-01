import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface VideoSplashProps {
  onComplete: () => void;
  videoSrc: string;
}

const VideoSplash: React.FC<VideoSplashProps> = ({ onComplete, videoSrc }) => {
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showSkip, setShowSkip] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleEnded = () => {
    setIsEnded(true);
    onComplete();
  };

  const enableAudio = () => {
    const video = videoRef.current;
    if (!video || isEnded) return;
    setIsMuted(false);
    video.muted = false;
    video.volume = 1;
    if (video.paused) {
      video.play().catch(err => {
        console.error("Video play failed on interaction:", err);
      });
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (video && isVideoLoaded) {
      video.play().catch(err => {
        console.error("Video play failed:", err);
      });
    }
  }, [isVideoLoaded]);

  useEffect(() => {
    const skipTimer = setTimeout(() => setShowSkip(true), 3000);
    const fallbackTimer = setTimeout(() => handleEnded(), 15000);

    return () => {
      clearTimeout(skipTimer);
      clearTimeout(fallbackTimer);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "power2.out" }}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden"
    >
      <div className="relative w-full h-full overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted={isMuted}
          autoPlay
          onLoadedData={() => setIsVideoLoaded(true)}
          onEnded={handleEnded}
          className={`absolute left-0 top-1/2 w-full h-auto max-h-full object-contain object-center -translate-y-1/2 transition-opacity duration-300 ${
            isVideoLoaded && !isEnded ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={videoSrc} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      {isVideoLoaded && isMuted && !isEnded && (
        <button
          type="button"
          onClick={enableAudio}
          className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-[110] rounded-full border border-white/20 bg-black/50 px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-white backdrop-blur-md transition hover:bg-white/15 sm:right-10 sm:top-10"
        >
          Enable sound
        </button>
      )}

      {/* Keep the main site reachable if mobile playback is blocked. */}
      <AnimatePresence>
        {(showSkip || !isVideoLoaded) && (
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={handleEnded}
            className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[110] min-h-11 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full text-white text-xs font-bold uppercase tracking-[0.15em] transition-all cursor-pointer sm:bottom-10 sm:right-10"
          >
            Skip Intro
          </motion.button>
        )}
      </AnimatePresence>

      {/* Loading Indicator */}
      {!isVideoLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 border border-white/10 border-t-primary rounded-full animate-spin shadow-[0_0_30px_rgba(0,174,239,0.2)]" />
        </div>
      )}
    </motion.div>
  );
};

export default VideoSplash;
