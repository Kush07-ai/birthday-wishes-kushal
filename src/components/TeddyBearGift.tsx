import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, Gift } from 'lucide-react';

interface TeddyBearGiftProps {
  themeColor: 'pink' | 'purple' | 'gold' | 'mint' | 'sky';
}

interface FloatingHeart {
  id: string;
  x: number;
  scale: number;
  delay: number;
  duration: number;
  rotation: number;
}

const colorMap = {
  pink: {
    text: 'text-pink-600',
    bg: 'bg-pink-50/60',
    border: 'border-pink-200/50',
    glow: 'shadow-pink-500/20 bg-pink-400/20',
    accent: 'bg-pink-500 hover:bg-pink-600',
    heartColor: 'text-pink-500',
    bubbleBg: 'bg-pink-500 text-white'
  },
  purple: {
    text: 'text-purple-600',
    bg: 'bg-purple-50/60',
    border: 'border-purple-200/50',
    glow: 'shadow-purple-500/20 bg-purple-400/20',
    accent: 'bg-purple-500 hover:bg-purple-600',
    heartColor: 'text-purple-500',
    bubbleBg: 'bg-purple-500 text-white'
  },
  gold: {
    text: 'text-amber-700',
    bg: 'bg-amber-50/60',
    border: 'border-amber-200/50',
    glow: 'shadow-amber-500/20 bg-amber-400/20',
    accent: 'bg-amber-500 hover:bg-amber-600',
    heartColor: 'text-amber-500',
    bubbleBg: 'bg-amber-600 text-white'
  },
  mint: {
    text: 'text-emerald-700',
    bg: 'bg-emerald-50/60',
    border: 'border-emerald-200/50',
    glow: 'shadow-emerald-500/20 bg-emerald-400/20',
    accent: 'bg-emerald-500 hover:bg-emerald-600',
    heartColor: 'text-emerald-500',
    bubbleBg: 'bg-emerald-600 text-white'
  },
  sky: {
    text: 'text-sky-600',
    bg: 'bg-sky-50/60',
    border: 'border-sky-200/50',
    glow: 'shadow-sky-500/20 bg-sky-400/20',
    accent: 'bg-sky-500 hover:bg-sky-600',
    heartColor: 'text-sky-500',
    bubbleBg: 'bg-sky-500 text-white'
  }
};

export default function TeddyBearGift({ themeColor }: TeddyBearGiftProps) {
  const [showSpeech, setShowSpeech] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [isGlowing, setIsGlowing] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const currentTheme = colorMap[themeColor] || colorMap.pink;

  // Trigger heart swarm
  const spawnHearts = (count = 8) => {
    const newHearts: FloatingHeart[] = [];
    for (let i = 0; i < count; i++) {
      newHearts.push({
        id: Math.random().toString(),
        x: 20 + Math.random() * 60, // position % across teddy bear width
        scale: 0.6 + Math.random() * 0.8,
        delay: Math.random() * 0.2,
        duration: 2 + Math.random() * 2,
        rotation: (Math.random() * 2 - 1) * 35
      });
    }
    setHearts(prev => [...prev, ...newHearts]);
  };

  const handleTeddyClick = () => {
    setIsJumping(true);
    setShowSpeech(true);
    spawnHearts(6);
    
    // reset jump animation after 600ms
    setTimeout(() => {
      setIsJumping(false);
    }, 600);

    // auto-fade speech bubble after 4 seconds
    const timer = setTimeout(() => {
      setShowSpeech(false);
    }, 4500);

    return () => clearTimeout(timer);
  };

  // Listen to global "birthday-card-opened" surprise trigger
  useEffect(() => {
    const handleSurprise = () => {
      setIsGlowing(true);
      setIsJumping(true);
      setShowSpeech(true);
      
      // Spawn a huge swarm of hearts!
      spawnHearts(16);

      setTimeout(() => {
        setIsJumping(false);
      }, 700);

      // Keep glowing aura active for 10 seconds then fade to gentle breathe
      const glowTimer = setTimeout(() => {
        setIsGlowing(false);
      }, 10000);

      const speechTimer = setTimeout(() => {
        setShowSpeech(false);
      }, 5000);

      return () => {
        clearTimeout(glowTimer);
        clearTimeout(speechTimer);
      };
    };

    window.addEventListener('birthday-card-opened', handleSurprise);
    return () => {
      window.removeEventListener('birthday-card-opened', handleSurprise);
    };
  }, []);

  // Clean up hearts when they float away
  useEffect(() => {
    if (hearts.length === 0) return;
    const interval = setInterval(() => {
      setHearts(prev => prev.filter(h => {
        // approximate cleanup after duration has passed
        return true; 
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [hearts.length]);

  return (
    <div 
      className={`w-full rounded-[32px] ${currentTheme.bg} backdrop-blur-xl border ${currentTheme.border} p-6 flex flex-col items-center justify-center relative overflow-hidden group hover:shadow-xl transition-all duration-300`}
    >
      {/* Surprise glow aura behind teddy */}
      <div 
        className={`absolute w-36 h-36 rounded-full filter blur-2xl transition-all duration-1000 ${
          isGlowing 
            ? 'scale-150 opacity-50 bg-amber-400' 
            : 'scale-100 opacity-20 bg-pink-300 group-hover:opacity-30'
        }`}
        style={{
          animation: 'pulse 3s infinite ease-in-out'
        }}
      />

      {/* Speech bubble */}
      <AnimatePresence>
        {showSpeech && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -5 }}
            className={`absolute top-4 left-4 right-4 z-20 px-4 py-2.5 rounded-2xl ${currentTheme.bubbleBg} shadow-md text-[11px] font-bold text-center leading-snug`}
          >
            A special teddy hug for you on your birthday! 🧸❤️
            {/* Speech bubble arrow */}
            <div 
              className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-transparent"
              style={{ borderTopColor: themeColor === 'gold' || themeColor === 'mint' ? '#d97706' : '#ec4899' }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Teddy Bear */}
      <motion.div 
        id="interactive-teddy"
        onClick={handleTeddyClick}
        animate={isJumping ? {
          y: [-10, -35, -5, -12, 0],
          scaleY: [0.95, 1.05, 0.9, 1.02, 1],
          rotate: [0, 4, -4, 2, 0]
        } : {}}
        transition={{ duration: 0.65, ease: "easeOut" }}
        className="w-28 h-28 relative z-10 cursor-pointer select-none mt-4 mb-2"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <svg 
          viewBox="0 0 120 120" 
          className="w-full h-full drop-shadow-md overflow-visible"
        >
          {/* DEFINITIONS FOR GRADIENTS AND SHADOWS */}
          <defs>
            <radialGradient id="bearFur" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#bf8f6b" />
              <stop offset="100%" stopColor="#8d5b34" />
            </radialGradient>
            <radialGradient id="bearInnerEar" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffc0cb" />
              <stop offset="100%" stopColor="#d27d85" />
            </radialGradient>
            <radialGradient id="snoutColor" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#faebd7" />
              <stop offset="100%" stopColor="#d2b48c" />
            </radialGradient>
          </defs>

          {/* LEFT EAR */}
          <circle cx="28" cy="28" r="14" fill="url(#bearFur)" stroke="#683d1c" strokeWidth="2" />
          <circle cx="28" cy="28" r="8" fill="url(#bearInnerEar)" />

          {/* RIGHT EAR */}
          <circle cx="92" cy="28" r="14" fill="url(#bearFur)" stroke="#683d1c" strokeWidth="2" />
          <circle cx="92" cy="28" r="8" fill="url(#bearInnerEar)" />

          {/* LEFT FOOT/PAW (BACK) */}
          <circle cx="34" cy="98" r="12" fill="url(#bearFur)" stroke="#683d1c" strokeWidth="2" />
          <circle cx="34" cy="98" r="7" fill="#faebd7" />

          {/* RIGHT FOOT/PAW (BACK) */}
          <circle cx="86" cy="98" r="12" fill="url(#bearFur)" stroke="#683d1c" strokeWidth="2" />
          <circle cx="86" cy="98" r="7" fill="#faebd7" />

          {/* TEDDY BODY */}
          <ellipse cx="60" cy="78" rx="26" ry="24" fill="url(#bearFur)" stroke="#683d1c" strokeWidth="2.5" />
          {/* Creamy tummy */}
          <ellipse cx="60" cy="78" rx="15" ry="14" fill="#faebd7" opacity="0.9" />

          {/* TEDDY HEAD */}
          <circle cx="60" cy="48" r="26" fill="url(#bearFur)" stroke="#683d1c" strokeWidth="2.5" />

          {/* EYES */}
          <circle cx="49" cy="44" r="3.5" fill="#1e1b18" />
          <circle cx="49" cy="42.5" r="1" fill="#ffffff" /> {/* Eye reflection */}

          <circle cx="71" cy="44" r="3.5" fill="#1e1b18" />
          <circle cx="71" cy="42.5" r="1" fill="#ffffff" /> {/* Eye reflection */}

          {/* CHEEKS */}
          <ellipse cx="43" cy="51" rx="4" ry="2.5" fill="#f87171" opacity="0.5" />
          <ellipse cx="77" cy="51" rx="4" ry="2.5" fill="#f87171" opacity="0.5" />

          {/* SNOUT & NOSE */}
          <ellipse cx="60" cy="52.5" rx="10" ry="7.5" fill="url(#snoutColor)" />
          {/* Nose */}
          <path d="M 55,49 L 65,49 Q 60,54 55,49 Z" fill="#1e1b18" />
          {/* Smile lines */}
          <path d="M 60,51 L 60,55" stroke="#1e1b18" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 57,55 Q 60,58 63,55" fill="none" stroke="#1e1b18" strokeWidth="1.5" strokeLinecap="round" />

          {/* HEART-SHAPED GIFT BOX (Held in center) */}
          <g transform="translate(60, 75) scale(0.9)">
            {/* Heart shape */}
            <path 
              d="M0,8 C-18,-15 -28,-3 0,16 C28,-3 18,-15 0,8 Z" 
              fill={themeColor === 'pink' ? '#db2777' : themeColor === 'purple' ? '#7c3aed' : '#f43f5e'} 
              stroke="#ffffff" 
              strokeWidth="1.5"
              className="drop-shadow-sm"
            />
            {/* Gift Box Ribbon/Bow */}
            <path d="M -4,-3 Q 0,-15 4,-3 Q 12,-15 4,0 Q 0,10 -4,0 Q -12,-15 -4,-3" fill="#fbbf24" stroke="#d97706" strokeWidth="0.75" />
            <circle cx="0" cy="-3" r="3.5" fill="#f59e0b" />
          </g>

          {/* LEFT HAND/ARM (Waving or resting) */}
          <g 
            className="origin-[25px_65px]"
            style={{
              animation: 'wave 2.2s infinite ease-in-out'
            }}
          >
            <ellipse cx="24" cy="65" rx="10" ry="8" fill="url(#bearFur)" stroke="#683d1c" strokeWidth="2" transform="rotate(-15 24 65)" />
            <circle cx="22" cy="65" r="5" fill="#faebd7" opacity="0.8" />
          </g>

          {/* RIGHT HAND/ARM */}
          <ellipse cx="96" cy="65" rx="10" ry="8" fill="url(#bearFur)" stroke="#683d1c" strokeWidth="2" transform="rotate(15 96 65)" />
          <circle cx="98" cy="65" r="5" fill="#faebd7" opacity="0.8" />

        </svg>

        {/* Surprise mini sparkles indicator */}
        <div className="absolute top-1 right-2 pointer-events-none text-yellow-400 select-none text-sm animate-pulse">
          ✨
        </div>
      </motion.div>

      {/* Floating hearts animation display */}
      <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none overflow-hidden z-10">
        <AnimatePresence>
          {hearts.map((h) => (
            <motion.div
              key={h.id}
              initial={{ y: 20, x: `${h.x}%`, scale: 0, opacity: 0.9 }}
              animate={{ 
                y: -140, 
                scale: h.scale, 
                opacity: 0,
                x: `${h.x + Math.sin(h.rotation) * 15}%`,
                rotate: h.rotation
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: h.duration, 
                delay: h.delay,
                ease: "easeOut" 
              }}
              className="absolute"
            >
              <Heart className={`w-4 h-4 fill-current ${currentTheme.heartColor}`} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Footer Title */}
      <span className="font-display font-bold text-xs text-slate-700 select-none relative z-10 mt-1">
        Teddy Gift Box 🧸
      </span>
      <p className="text-[9px] text-slate-400 font-medium text-center leading-tight mt-1 relative z-10">
        Tap the bear for a warm hug and hearts!
      </p>

      {/* Keyframe injection for cute waving */}
      <style>{`
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-24deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.15; }
          50% { transform: scale(1.15); opacity: 0.35; }
        }
      `}</style>
    </div>
  );
}
