import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Sliders, Music } from 'lucide-react';

interface MusicVisualizerProps {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  themeColor: 'pink' | 'purple' | 'gold' | 'mint' | 'sky';
}

type VisualizerMode = 'bars' | 'wave' | 'circle';

export default function MusicVisualizer({ analyser, isPlaying, themeColor }: MusicVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const [mode, setMode] = useState<VisualizerMode>('bars');

  // Theme colors hex mappings
  const getColorPalette = (color: string) => {
    switch (color) {
      case 'pink':
        return { primary: '#ec4899', secondary: '#f43f5e', accent: '#fbcfe8', glow: 'rgba(236,72,153,0.5)' };
      case 'purple':
        return { primary: '#a855f7', secondary: '#6366f1', accent: '#e9d5ff', glow: 'rgba(168,85,247,0.5)' };
      case 'gold':
        return { primary: '#f59e0b', secondary: '#d97706', accent: '#fef3c7', glow: 'rgba(245,158,11,0.5)' };
      case 'mint':
        return { primary: '#10b981', secondary: '#059669', accent: '#d1fae5', glow: 'rgba(16,185,129,0.5)' };
      case 'sky':
        return { primary: '#0ea5e9', secondary: '#2563eb', accent: '#e0f2fe', glow: 'rgba(14,165,233,0.5)' };
      default:
        return { primary: '#ec4899', secondary: '#f43f5e', accent: '#fbcfe8', glow: 'rgba(236,72,153,0.5)' };
    }
  };

  const palette = getColorPalette(themeColor);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high display resolution
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Buffer arrays
    let dataArray: Uint8Array;
    let bufferLength = 128;
    
    if (analyser) {
      analyser.fftSize = 256;
      bufferLength = analyser.frequencyBinCount;
      dataArray = new Uint8Array(bufferLength);
    } else {
      dataArray = new Uint8Array(bufferLength);
    }

    // Audio-reactive decorative birthday & music particles
    interface VisualizerParticle {
      x: number;
      y: number;
      speed: number;
      baseSize: number;
      char: string;
      angle: number;
      angleSpeed: number;
      freqIndex: number;
      opacity: number;
    }

    const particles: VisualizerParticle[] = [];
    const glyphs = ['🎵', '🎶', '✨', '🎈', '🎉', '🎁', '🍰', '⭐'];
    
    // Create 10 floating visualizer particles
    for (let i = 0; i < 10; i++) {
      particles.push({
        x: Math.random() * 240 + 20,
        y: Math.random() * 80 + 10,
        speed: 0.15 + Math.random() * 0.25,
        baseSize: 7 + Math.random() * 7,
        char: glyphs[Math.floor(Math.random() * glyphs.length)],
        angle: Math.random() * Math.PI * 2,
        angleSpeed: 0.01 + Math.random() * 0.02,
        freqIndex: Math.floor(Math.random() * (bufferLength / 2)),
        opacity: 0.15 + Math.random() * 0.25
      });
    }

    let fakePhase = 0; // for animated simulation fallback

    const render = () => {
      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      // Clear with elegant translucent fade for motion trails
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(0, 0, width, height);

      fakePhase += 0.05;

      // Fill data array
      if (analyser && isPlaying) {
        if (mode === 'wave') {
          analyser.getByteTimeDomainData(dataArray);
        } else {
          analyser.getByteFrequencyData(dataArray);
        }
      } else {
        // Synthesise a gentle ambient waveform or bars when paused or simulated
        for (let i = 0; i < bufferLength; i++) {
          if (isPlaying) {
            // Active simulated rhythmic pattern
            const freqFactor = (i / bufferLength) * Math.PI * 4;
            const amp = 40 + Math.sin(fakePhase + freqFactor) * 25 + Math.cos(fakePhase * 1.5 - freqFactor) * 15;
            dataArray[i] = mode === 'wave' ? 128 + Math.sin(fakePhase + freqFactor) * 35 : amp;
          } else {
            // Idle breathing pattern
            const breathe = Math.sin(fakePhase * 0.3) * 8 + 10;
            dataArray[i] = mode === 'wave' ? 128 + Math.sin((i / bufferLength) * Math.PI * 2) * breathe : breathe;
          }
        }
      }

      // Draw and update our audio-reactive birthday/music particles in the background
      particles.forEach((p) => {
        // Fetch real-time frequency amplitude at particle's target frequency
        const amp = dataArray[p.freqIndex] || 0;
        const scale = isPlaying ? 1 + (amp / 255) * 0.9 : 1;
        const particleSize = p.baseSize * scale;

        // Update position: drift upward, wave horizontally
        p.y -= p.speed * (isPlaying ? 1.5 : 0.6) * (1 + (amp / 255) * 0.5);
        p.angle += p.angleSpeed;
        const xOffset = Math.sin(p.angle) * 0.3;
        p.x += xOffset;

        // Recircle if particle rises above top
        if (p.y < -15) {
          p.y = height + 15;
          p.x = Math.random() * (width - 40) + 20;
          p.char = glyphs[Math.floor(Math.random() * glyphs.length)];
          p.opacity = 0.15 + Math.random() * 0.25;
        }

        // Draw particle
        ctx.save();
        ctx.globalAlpha = p.opacity * (isPlaying ? 1.2 : 0.7);
        ctx.font = `${particleSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Match the glow with the current theme color
        if (isPlaying && amp > 100) {
          ctx.shadowBlur = 6;
          ctx.shadowColor = palette.glow;
        }
        
        ctx.fillText(p.char, p.x, p.y);
        ctx.restore();
      });

      // DRAW VISUALIZER MODES
      if (mode === 'bars') {
        const barWidth = (width / bufferLength) * 1.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const value = dataArray[i];
          const percent = value / 255;
          const barHeight = percent * height * 0.85;

          // Double gradient coloring
          const grad = ctx.createLinearGradient(0, height, 0, height - barHeight);
          grad.addColorStop(0, palette.secondary);
          grad.addColorStop(0.5, palette.primary);
          grad.addColorStop(1, palette.accent);

          ctx.fillStyle = grad;
          
          // Draw rounded bars
          ctx.beginPath();
          ctx.roundRect(x, height - barHeight, barWidth - 2, barHeight, [4, 4, 0, 0]);
          ctx.fill();

          // Add a tiny glowing dot above active bars
          if (percent > 0.4) {
            ctx.fillStyle = palette.primary;
            ctx.shadowBlur = 8;
            ctx.shadowColor = palette.glow;
            ctx.beginPath();
            ctx.arc(x + barWidth / 2 - 1, height - barHeight - 4, 1.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0; // reset
          }

          x += barWidth;
        }
      } 
      else if (mode === 'wave') {
        ctx.beginPath();
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Glowing outline
        ctx.shadowBlur = 6;
        ctx.shadowColor = palette.glow;

        const grad = ctx.createLinearGradient(0, 0, width, 0);
        grad.addColorStop(0, palette.secondary);
        grad.addColorStop(0.5, palette.primary);
        grad.addColorStop(1, palette.accent);
        ctx.strokeStyle = grad;

        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * height) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }

          x += sliceWidth;
        }

        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      } 
      else if (mode === 'circle') {
        const centerX = width / 2;
        const centerY = height / 2;
        const baseRadius = Math.min(centerX, centerY) * 0.45;

        // Multi rings
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius * 0.8, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 8;
        ctx.shadowColor = palette.glow;

        const circleGrad = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.7, centerX, centerY, baseRadius * 1.5);
        circleGrad.addColorStop(0, palette.primary);
        circleGrad.addColorStop(0.7, palette.secondary);
        circleGrad.addColorStop(1, 'transparent');
        ctx.strokeStyle = circleGrad;

        ctx.beginPath();
        for (let i = 0; i < bufferLength; i += 2) {
          const value = dataArray[i];
          const percent = value / 255;
          const offset = percent * 40;
          const angle = (i / bufferLength) * Math.PI * 2 + fakePhase * 0.2;

          const r = baseRadius + offset;
          const x = centerX + Math.cos(angle) * r;
          const y = centerY + Math.sin(angle) * r;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        ctx.stroke();

        // Inner glowing core
        ctx.shadowBlur = 12;
        ctx.fillStyle = palette.accent;
        ctx.beginPath();
        const coreScale = isPlaying ? 1 + (dataArray[10] / 255) * 0.15 : 1;
        ctx.arc(centerX, centerY, baseRadius * 0.4 * coreScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [analyser, isPlaying, mode, palette]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between">
      {/* Visualizer Frame */}
      <div className="relative w-full flex-1 min-h-[90px] h-[90px] rounded-2xl overflow-hidden bg-slate-900/10 backdrop-blur-[2px] border border-white/20 p-1 flex items-center justify-center">
        <canvas ref={canvasRef} className="w-full h-full rounded-xl" />
        
        {/* Play indicator dot */}
        {isPlaying && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-600 font-semibold">Live Visuals</span>
          </div>
        )}
      </div>

      {/* Visualizer Controls / Selectors */}
      <div className="w-full flex items-center justify-between gap-2 px-1 mt-2.5">
        <div className="flex items-center gap-1">
          <Music className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-sans text-[10px] uppercase font-bold text-slate-500 tracking-wider">Visualizer Mode</span>
        </div>
        
        <div className="flex items-center gap-1 bg-white/40 p-0.5 rounded-lg border border-white/50 shadow-inner">
          <button
            id="vis-mode-bars"
            onClick={() => setMode('bars')}
            className={`px-2 py-1 rounded-md font-sans text-[10px] font-semibold transition-all cursor-pointer ${
              mode === 'bars'
                ? 'bg-white shadow-sm text-slate-800'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Bars
          </button>
          <button
            id="vis-mode-wave"
            onClick={() => setMode('wave')}
            className={`px-2 py-1 rounded-md font-sans text-[10px] font-semibold transition-all cursor-pointer ${
              mode === 'wave'
                ? 'bg-white shadow-sm text-slate-800'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Waves
          </button>
          <button
            id="vis-mode-circle"
            onClick={() => setMode('circle')}
            className={`px-2 py-1 rounded-md font-sans text-[10px] font-semibold transition-all cursor-pointer ${
              mode === 'circle'
                ? 'bg-white shadow-sm text-slate-800'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Aura
          </button>
        </div>
      </div>
    </div>
  );
}
