import React, { useRef, useEffect, useState, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: string;
  type: 'dust' | 'orb' | 'streak';
  life: number;
}

interface ScratchLogoProps {
  onComplete: () => void;
  logoSrc: string;
  size?: number;
  threshold?: number;
}

const ScratchLogo: React.FC<ScratchLogoProps> = ({ 
  onComplete, 
  logoSrc, 
  size = 200, 
  threshold = 15 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sparklesCanvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const [isScratching, setIsScratching] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [rubsCount, setRubsCount] = useState(0);

  const createSparkles = (x: number, y: number) => {
    const colors = ['#2F6BFF', '#00D9FF', '#7A5CFF', '#DDF4FF'];
    const types: ('dust' | 'orb' | 'streak')[] = ['dust', 'orb', 'streak'];
    
    for (let i = 0; i < 12; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        alpha: 1,
        life: 1,
        size: type === 'dust' ? Math.random() * 2 + 0.5 : type === 'orb' ? Math.random() * 4 + 2 : Math.random() * 3 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        type
      });
    }
  };

  const drawParticles = (ctx: CanvasRenderingContext2D) => {
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    
    particlesRef.current.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha * p.life;
      
      // Layered Glow Effect
      ctx.shadowBlur = p.type === 'orb' ? 20 : 10;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;

      if (p.type === 'streak') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
        ctx.lineWidth = p.size;
        ctx.strokeStyle = p.color;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // White hot sparkle core for larger particles
        if (p.size > 3) {
          ctx.shadowBlur = 5;
          ctx.shadowColor = '#FFFFFF';
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96; // Friction
      p.vy *= 0.96;
      p.life -= 0.02;
      ctx.restore();
    });
  };

  const handleScratch = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isScratching || completed) return;

    const canvas = sparklesCanvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = (e as React.MouseEvent).clientX - rect.left;
      y = (e as React.MouseEvent).clientY - rect.top;
    }

    createSparkles(x, y);
  }, [isScratching, completed]);

  useEffect(() => {
    let frame: number;
    const loop = () => {
      const canvas = sparklesCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          drawParticles(ctx);
        }
      }
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleMouseDown = () => {
    setIsScratching(true);
    setRubsCount(prev => {
      const next = prev + 1;
      if (next >= 1) {
        setTimeout(() => {
          setCompleted(true);
          onComplete();
        }, 500); // Small delay to enjoy final sparkles
      }
      return next;
    });
  };
  const handleMouseUp = () => setIsScratching(false);

  // Use a wider aspect ratio for the container
  const width = size * 1.5;
  const height = size;

  return (
    <div 
      className="relative flex flex-col items-center justify-center p-8 active:scale-95 transition-transform duration-300"
      style={{ width: width + 40, height: height + 40 }}
    >
      <div 
        className={`relative transition-all duration-1000 ${completed ? 'scale-150 blur-2xl opacity-0' : 'scale-100 opacity-100'}`}
        style={{ width, height }}
      >
        {/* The Genie Lamp Image - Always Visible */}
        <img 
          src={logoSrc} 
          alt="Magic Lamp" 
          className="w-full h-full object-contain pointer-events-none drop-shadow-[0_0_40px_rgba(0,217,255,0.4)]"
        />

        {/* Interaction Surface & Sparkles Layer */}
        <canvas
          ref={sparklesCanvasRef}
          width={width}
          height={height}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onMouseMove={handleScratch}
          onTouchStart={handleMouseDown}
          onTouchEnd={handleMouseUp}
          onTouchMove={handleScratch}
          className="absolute inset-0 cursor-pointer z-20"
        />
        
        {!completed && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
             <div className="w-full h-full rounded-full border border-primary/10 animate-pulse-slow blur-xl" />
          </div>
        )}
      </div>

      {completed && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 bg-primary/30 rounded-full blur-[120px] animate-pulse" />
        </div>
      )}
    </div>
  );
};

export default ScratchLogo;
