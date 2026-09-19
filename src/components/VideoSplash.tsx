import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface VideoSplashProps {
  onComplete: () => void;
  videoSrc: string;
}

const VideoSplash: React.FC<VideoSplashProps> = ({ onComplete, videoSrc }) => {
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleEnded = () => {
    setIsEnded(true);
    onComplete();
  };

  const handleUserInteraction = () => {
    const video = videoRef.current;
    if (!video || isEnded) return;
    if (video.paused) {
      video.muted = false;
      video.volume = 1;
      video.play().catch(err => {
        console.error("Video play failed on interaction:", err);
      });
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (video && isVideoLoaded) {
      video.muted = false;
      video.volume = 1;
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
      onClick={handleUserInteraction}
      onTouchStart={handleUserInteraction}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden"
    >
      <div className="relative w-full h-full overflow-hidden">
        <video
          ref={videoRef}
          playsInline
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

      {/* Skip Button */}
      <AnimatePresence>
        {showSkip && (
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={handleEnded}
            className="absolute bottom-10 right-10 z-[110] px-6 py-2 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-full text-white text-[10px] font-bold uppercase tracking-[0.2em] transition-all cursor-pointer"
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
