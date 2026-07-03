import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { ConfettiItem } from '../types';

interface ConfettiCanvasProps {
  themeColor: 'pink' | 'purple' | 'gold' | 'mint' | 'sky';
}

export interface ConfettiCanvasRef {
  triggerBurst: (count?: number, originX?: number, originY?: number) => void;
  playPopSound: () => void;
  triggerFireworks: (originX?: number, originY?: number) => void;
}

const THEME_COLORS: Record<string, string[]> = {
  pink: ['#ec4899', '#f43f5e', '#fbcfe8', '#f472b6', '#fb7185', '#ffd1dc', '#fffbeb'],
  purple: ['#a855f7', '#818cf8', '#6366f1', '#c084fc', '#e9d5ff', '#c7d2fe', '#fffbeb'],
  gold: ['#f59e0b', '#fbbf24', '#fef3c7', '#d97706', '#fb923c', '#ffedd5', '#fef08a'],
  mint: ['#10b981', '#34d399', '#6ee7b7', '#059669', '#a7f3d0', '#ecfdf5', '#fef08a'],
  sky: ['#0ea5e9', '#38bdf8', '#7dd3fc', '#2563eb', '#bae6fd', '#f0f9ff', '#fffbeb']
};

const ConfettiCanvas = forwardRef<ConfettiCanvasRef, ConfettiCanvasProps>(({ themeColor }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ConfettiItem[]>([]);
  const animationRef = useRef<number | null>(null);

  const colors = THEME_COLORS[themeColor] || THEME_COLORS.pink;

  // Synthesize popping sound using oscillator
  const playPopSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const popCtx = new AudioCtxClass();
      
      const osc = popCtx.createOscillator();
      const gainNode = popCtx.createGain();
      
      osc.type = 'sine';
      // Pitch-sweep downwards instantly to sound like popping bubble
      osc.frequency.setValueAtTime(550, popCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, popCtx.currentTime + 0.08);
      
      gainNode.gain.setValueAtTime(0.12, popCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, popCtx.currentTime + 0.08);
      
      osc.connect(gainNode);
      gainNode.connect(popCtx.destination);
      
      osc.start();
      osc.stop(popCtx.currentTime + 0.09);
    } catch (e) {
      console.warn("Pop synthesizer ignored due to policy", e);
    }
  };

  // Generate explosive burst of confetti
  const triggerBurst = (count = 60, originX?: number, originY?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width / window.devicePixelRatio;
    const height = canvas.height / window.devicePixelRatio;

    const startX = originX !== undefined ? originX : width / 2;
    const startY = originY !== undefined ? originY : height * 0.45;

    const newParticles: ConfettiItem[] = [];
    const shapes: ('circle' | 'square' | 'triangle' | 'heart')[] = ['circle', 'square', 'triangle', 'heart'];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 8; // Burst velocity
      
      newParticles.push({
        id: Math.random().toString(),
        x: startX,
        y: startY,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 4 + Math.random() * 7,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed - (1 + Math.random() * 2), // upward bias
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() * 2 - 1) * 8,
        opacity: 1
      });
    }

    particlesRef.current = [...particlesRef.current, ...newParticles];
  };

  // Synthesize firework explosion sound (deep bass boom + crackles)
  const playFireworkSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      const now = ctx.currentTime;

      // 1. Deep Bass Boom
      const osc = ctx.createOscillator();
      const gainOsc = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(25, now + 0.35);
      
      gainOsc.gain.setValueAtTime(0.35, now);
      gainOsc.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      
      osc.connect(gainOsc);
      gainOsc.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);

      // 2. High Sparkle Crackles
      for (let i = 0; i < 6; i++) {
        const timeOffset = 0.05 + Math.random() * 0.2;
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(900 + Math.random() * 1100, now + timeOffset);
        clickOsc.frequency.exponentialRampToValueAtTime(80, now + timeOffset + 0.06);
        
        clickGain.gain.setValueAtTime(0.06, now + timeOffset);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + 0.06);
        
        clickOsc.connect(clickGain);
        clickGain.connect(ctx.destination);
        clickOsc.start(now + timeOffset);
        clickOsc.stop(now + timeOffset + 0.07);
      }
    } catch (e) {
      console.warn("Firework synth ignored due to browser policy", e);
    }
  };

  // Generate explosive multi-colored fireworks
  const triggerFireworks = (originX?: number, originY?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width / window.devicePixelRatio;
    const height = canvas.height / window.devicePixelRatio;

    const startX = originX !== undefined ? originX : width / 2;
    const startY = originY !== undefined ? originY : height * 0.35;

    playFireworkSound();

    const newParticles: ConfettiItem[] = [];
    const count = 90;
    const fireworkColors = [
      '#ff0055', '#ff9900', '#00ffcc', '#bf00ff', '#ff00aa', 
      '#00ff33', '#ffff00', '#0099ff', '#ff5500', '#eab308'
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const force = 3.5 + Math.random() * 6.5;
      const speed = force;
      
      newParticles.push({
        id: Math.random().toString(),
        x: startX,
        y: startY,
        color: fireworkColors[Math.floor(Math.random() * fireworkColors.length)],
        size: 3.5 + Math.random() * 3.5,
        shape: 'sparkle',
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() * 2 - 1) * 15,
        opacity: 1,
        isFirework: true,
        trail: [{ x: startX, y: startY }],
        fadeSpeed: 0.009 + Math.random() * 0.013
      });
    }

    particlesRef.current = [...particlesRef.current, ...newParticles];
  };

  // Expose triggers to parent components
  useImperativeHandle(ref, () => ({
    triggerBurst,
    playPopSound,
    triggerFireworks
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Initial background ambient drift
    const shapes: ('circle' | 'square' | 'triangle' | 'heart')[] = ['circle', 'square', 'triangle', 'heart'];
    const ambientCount = 35;
    const ambientParticles: ConfettiItem[] = [];
    
    for (let i = 0; i < ambientCount; i++) {
      ambientParticles.push({
        id: Math.random().toString(),
        x: Math.random() * (canvas.width / window.devicePixelRatio),
        y: Math.random() * -(canvas.height / window.devicePixelRatio),
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 3 + Math.random() * 6,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        velocityX: Math.random() * 1.5 - 0.75,
        velocityY: 1 + Math.random() * 1.5,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() * 2 - 1) * 2,
        opacity: 0.4 + Math.random() * 0.6
      });
    }
    particlesRef.current = ambientParticles;

    // Drawing helper for custom shapes
    const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y + size / 4);
      ctx.quadraticCurveTo(x, y, x + size / 2, y);
      ctx.quadraticCurveTo(x + size, y, x + size, y + size / 3);
      ctx.quadraticCurveTo(x + size, y + (size * 2) / 3, x + size / 2, y + size);
      ctx.quadraticCurveTo(x, y + (size * 2) / 3, x, y + size / 3);
      ctx.quadraticCurveTo(x, y, x, y + size / 4);
      ctx.closePath();
      ctx.fill();
    };

    // Render loop
    const render = () => {
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;

      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Update positions
        p.x += p.velocityX;
        p.y += p.velocityY;
        p.rotation += p.rotationSpeed;
        
        // Gravity & Wind resistance / physics
        if (p.isFirework) {
          p.velocityY += 0.03; // lighter gravity for firework sparkle
          p.velocityX *= 0.96; // deceleration
          p.velocityY *= 0.96;
          
          if (p.trail) {
            p.trail.push({ x: p.x, y: p.y });
            if (p.trail.length > 5) {
              p.trail.shift();
            }
          }
          p.opacity -= p.fadeSpeed || 0.01;
        } else {
          p.velocityY += 0.08; // gravity
          p.velocityX *= 0.98; // horizontal friction

          // Fade out explosive burst particles once they start falling below card
          if (Math.abs(p.velocityX) > 1 || p.y > h * 0.5) {
            p.opacity -= 0.01;
          }
        }

        // Remove offscreen or fully transparent particles
        if (p.y > h + 20 || p.opacity <= 0 || p.x < -20 || p.x > w + 20) {
          particles.splice(i, 1);
          continue;
        }

        // Draw trail if exists (for fireworks)
        if (p.isFirework && p.trail && p.trail.length > 1) {
          ctx.save();
          ctx.globalAlpha = p.opacity * 0.45;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let j = 1; j < p.trail.length; j++) {
            ctx.lineTo(p.trail[j].x, p.trail[j].y);
          }
          ctx.stroke();
          ctx.restore();
        }

        // Draw particle
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.opacity);

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.shape === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(p.size / 2, p.size / 2);
          ctx.lineTo(-p.size / 2, p.size / 2);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'heart') {
          drawHeart(ctx, -p.size / 2, -p.size / 2, p.size);
        } else if (p.shape === 'sparkle') {
          ctx.beginPath();
          const r = p.size;
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.quadraticCurveTo(0, 0, 0, r);
          ctx.quadraticCurveTo(0, 0, -r, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      // Maintain ambient sprinkle
      if (particles.length < 40) {
        particles.push({
          id: Math.random().toString(),
          x: Math.random() * w,
          y: -20,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 3 + Math.random() * 5,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          velocityX: Math.random() * 1.2 - 0.6,
          velocityY: 0.8 + Math.random() * 1.2,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() * 2 - 1) * 3,
          opacity: 0.5 + Math.random() * 0.5
        });
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [colors]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
    />
  );
});

ConfettiCanvas.displayName = 'ConfettiCanvas';
export default ConfettiCanvas;
