import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, Edit2, Check, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

interface CountdownWidgetProps {
  themeColor: 'pink' | 'purple' | 'gold' | 'mint' | 'sky';
  friendName: string;
}

const colorMap = {
  pink: {
    text: 'text-pink-600',
    bgGradient: 'from-pink-500 to-rose-500',
    badge: 'bg-pink-100/80 text-pink-700 border-pink-200/50',
    button: 'bg-pink-500 hover:bg-pink-600 focus:ring-pink-400',
    ring: 'focus:ring-pink-500 focus:border-pink-500',
    cardHighlight: 'border-pink-200/40 bg-pink-50/10',
    numberGlow: 'shadow-pink-500/10'
  },
  purple: {
    text: 'text-purple-600',
    bgGradient: 'from-purple-500 to-indigo-600',
    badge: 'bg-purple-100/80 text-purple-700 border-purple-200/50',
    button: 'bg-purple-500 hover:bg-purple-600 focus:ring-purple-400',
    ring: 'focus:ring-purple-500 focus:border-purple-500',
    cardHighlight: 'border-purple-200/40 bg-purple-50/10',
    numberGlow: 'shadow-purple-500/10'
  },
  gold: {
    text: 'text-amber-700',
    bgGradient: 'from-amber-500 to-yellow-600',
    badge: 'bg-amber-100/80 text-amber-800 border-amber-200/50',
    button: 'bg-amber-500 hover:bg-amber-600 focus:ring-amber-400',
    ring: 'focus:ring-amber-500 focus:border-amber-500',
    cardHighlight: 'border-amber-200/40 bg-amber-50/10',
    numberGlow: 'shadow-amber-500/10'
  },
  mint: {
    text: 'text-emerald-700',
    bgGradient: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-100/80 text-emerald-800 border-emerald-200/50',
    button: 'bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-400',
    ring: 'focus:ring-emerald-500 focus:border-emerald-500',
    cardHighlight: 'border-emerald-200/40 bg-emerald-50/10',
    numberGlow: 'shadow-emerald-500/10'
  },
  sky: {
    text: 'text-sky-600',
    bgGradient: 'from-sky-500 to-blue-600',
    badge: 'bg-sky-100/80 text-sky-700 border-sky-200/50',
    button: 'bg-sky-500 hover:bg-sky-600 focus:ring-sky-400',
    ring: 'focus:ring-sky-500 focus:border-sky-500',
    cardHighlight: 'border-sky-200/40 bg-sky-50/10',
    numberGlow: 'shadow-sky-500/10'
  }
};

export default function CountdownWidget({ themeColor, friendName }: CountdownWidgetProps) {
  const currentPalette = colorMap[themeColor] || colorMap.pink;

  // Initialize target date from localStorage or calculate default (5 days from now)
  const getInitialTarget = () => {
    const saved = localStorage.getItem('birthday-countdown-target');
    if (saved) {
      // Validate saved date
      const parsed = new Date(saved);
      if (!isNaN(parsed.getTime())) {
        return saved;
      }
    }
    // Default to 5 days from now at 00:00
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 5);
    defaultDate.setHours(0, 0, 0, 0);
    
    // Format to YYYY-MM-DDTHH:mm for datetime-local input
    const year = defaultDate.getFullYear();
    const month = String(defaultDate.getMonth() + 1).padStart(2, '0');
    const day = String(defaultDate.getDate()).padStart(2, '0');
    const hours = String(defaultDate.getHours()).padStart(2, '0');
    const minutes = String(defaultDate.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const [targetDateTime, setTargetDateTime] = useState<string>(getInitialTarget());
  const [isEditing, setIsEditing] = useState(false);
  const [inputVal, setInputVal] = useState(targetDateTime);
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false
  });

  // Keep calculating remaining time
  const calculateTimeLeft = () => {
    const difference = +new Date(targetDateTime) - +new Date();
    
    if (difference <= 0) {
      setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
      return;
    }

    setTimeLeft({
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      isExpired: false
    });
  };

  // Run on mount and when target date changes
  useEffect(() => {
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDateTime]);

  // Handle save target date
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newDate = new Date(inputVal);
    if (isNaN(newDate.getTime())) {
      alert('Please select a valid date and time.');
      return;
    }
    setTargetDateTime(inputVal);
    localStorage.setItem('birthday-countdown-target', inputVal);
    setIsEditing(false);
  };

  const handleReset = () => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 5);
    defaultDate.setHours(0, 0, 0, 0);
    const year = defaultDate.getFullYear();
    const month = String(defaultDate.getMonth() + 1).padStart(2, '0');
    const day = String(defaultDate.getDate()).padStart(2, '0');
    const hours = String(defaultDate.getHours()).padStart(2, '0');
    const minutes = String(defaultDate.getMinutes()).padStart(2, '0');
    const val = `${year}-${month}-${day}T${hours}:${minutes}`;
    setInputVal(val);
    setTargetDateTime(val);
    localStorage.setItem('birthday-countdown-target', val);
  };

  // Format the target date nicely for human reading
  const formatFriendlyTarget = () => {
    try {
      const date = new Date(targetDateTime);
      return date.toLocaleDateString(undefined, { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  const displayFriend = friendName || 'My Friend';

  return (
    <div className={`w-full rounded-[32px] glass-card border border-white/60 p-6 md:p-8 shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl ${currentPalette.cardHighlight}`}>
      {/* Background radial soft light blur */}
      <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/20 rounded-full filter blur-2xl" />
      
      {/* Header Row */}
      <div className="flex justify-between items-center mb-5 relative z-10">
        <div className="flex items-center gap-2">
          <span className={`p-1.5 rounded-xl ${currentPalette.badge} border flex items-center justify-center`}>
            <Calendar className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-display font-extrabold text-sm text-slate-800 leading-none">
              Birthday Countdown
            </h3>
            <p className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-wider font-mono">
              For {displayFriend}
            </p>
          </div>
        </div>

        <button 
          onClick={() => {
            setInputVal(targetDateTime);
            setIsEditing(!isEditing);
          }}
          className={`p-2 rounded-full hover:bg-white/50 border border-transparent hover:border-slate-100 transition-all text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer`}
          title="Change Target Date"
        >
          {isEditing ? <Check className={`w-4 h-4 ${currentPalette.text}`} /> : <Edit2 className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.form 
            key="edit-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSave}
            className="flex flex-col gap-4 relative z-10"
          >
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                Target Date & Time
              </label>
              <input 
                type="datetime-local" 
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-white/70 text-sm font-sans text-slate-800 outline-none focus:ring-2 ${currentPalette.ring} transition-all`}
                required
              />
            </div>

            <div className="flex gap-2">
              <button 
                type="submit"
                className={`flex-1 py-2.5 px-4 rounded-2xl text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 shadow-md ${currentPalette.button} transition-all cursor-pointer`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Countdown</span>
              </button>
              <button 
                type="button"
                onClick={handleReset}
                className="py-2.5 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-display font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                title="Reset to 5 Days from Now"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.div 
            key="display-timer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10"
          >
            {timeLeft.isExpired ? (
              // Countdown Expired/Celebrating State
              <div className="flex flex-col items-center justify-center py-4 text-center">
                <motion.div 
                  animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-5xl mb-3"
                >
                  🎉
                </motion.div>
                <h4 className={`font-display font-black text-xl md:text-2xl ${currentPalette.text} uppercase tracking-tight`}>
                  It's Celebration Time!
                </h4>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Happy Birthday to {displayFriend}! 🎂🍰🎈
                </p>
                <button
                  onClick={() => setIsEditing(true)}
                  className="mt-4 px-4 py-1.5 rounded-full bg-white/80 border border-slate-200/60 hover:bg-white text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-800 flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Set Next Year</span>
                </button>
              </div>
            ) : (
              // Active Countdown State
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-4 gap-3">
                  {/* Days card */}
                  <div className="flex flex-col items-center p-3 rounded-2xl bg-white/60 border border-white/80 shadow-sm relative group overflow-hidden">
                    <span className="font-display font-black text-2xl md:text-3xl text-slate-800 tracking-tight leading-none">
                      {timeLeft.days}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-wider font-mono">
                      Days
                    </span>
                  </div>

                  {/* Hours card */}
                  <div className="flex flex-col items-center p-3 rounded-2xl bg-white/60 border border-white/80 shadow-sm relative overflow-hidden">
                    <span className="font-display font-black text-2xl md:text-3xl text-slate-800 tracking-tight leading-none">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-wider font-mono">
                      Hours
                    </span>
                  </div>

                  {/* Minutes card */}
                  <div className="flex flex-col items-center p-3 rounded-2xl bg-white/60 border border-white/80 shadow-sm relative overflow-hidden">
                    <span className="font-display font-black text-2xl md:text-3xl text-slate-800 tracking-tight leading-none">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-wider font-mono">
                      Mins
                    </span>
                  </div>

                  {/* Seconds card */}
                  <div className="flex flex-col items-center p-3 rounded-2xl bg-white/60 border border-white/80 shadow-sm relative overflow-hidden">
                    <motion.span 
                      key={timeLeft.seconds}
                      initial={{ opacity: 0.7, y: -2 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`font-display font-black text-2xl md:text-3xl ${currentPalette.text} tracking-tight leading-none`}
                    >
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </motion.span>
                    <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-wider font-mono">
                      Secs
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center border-t border-slate-100/50 pt-3 mt-1 px-1">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1 font-sans">
                    <Clock className="w-3 h-3 text-slate-400" />
                    Target: <b className="text-slate-700 font-semibold">{formatFriendlyTarget()}</b>
                  </span>
                  
                  {timeLeft.days === 0 && timeLeft.hours < 12 && (
                    <span className="flex items-center gap-1 text-[9px] text-rose-500 font-extrabold uppercase tracking-widest font-mono animate-pulse">
                      <Sparkles className="w-3 h-3 text-rose-500" />
                      Get Ready!
                    </span>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
