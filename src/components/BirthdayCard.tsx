import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Flame, Volume2, Mic, MicOff, Heart, Gift, RotateCcw, HelpCircle, Camera, Upload, Trash2, Check, RefreshCw, X } from 'lucide-react';
import { CardCustomization, Balloon } from '../types';
import coverImage from '../assets/images/birthday_card_cover_1783018554631.jpg';

interface BirthdayCardProps {
  customization: CardCustomization;
  onTriggerConfetti: (count?: number, x?: number, y?: number) => void;
  onTriggerFireworks?: (x?: number, y?: number) => void;
  playPopSound: () => void;
  onOpenChange?: (isOpen: boolean) => void;
  onChangeCustomization?: (updates: Partial<CardCustomization>) => void;
  onPhotoClick?: () => void;
}

const PALETTE_CLASSES = {
  pink: {
    bg: 'from-pink-50 to-rose-100',
    cardCover: 'bg-gradient-to-br from-pink-400 via-rose-500 to-pink-600 border-pink-300',
    accent: 'bg-pink-500 hover:bg-pink-600 text-white',
    badge: 'bg-pink-100 text-pink-700 border-pink-200',
    ring: 'focus:ring-pink-400',
    text: 'text-pink-600',
    primary: '#ec4899'
  },
  purple: {
    bg: 'from-purple-50 to-indigo-100',
    cardCover: 'bg-gradient-to-br from-purple-400 via-indigo-500 to-purple-600 border-purple-300',
    accent: 'bg-purple-500 hover:bg-purple-600 text-white',
    badge: 'bg-purple-100 text-purple-700 border-purple-200',
    ring: 'focus:ring-purple-400',
    text: 'text-purple-600',
    primary: '#a855f7'
  },
  gold: {
    bg: 'from-amber-50 to-orange-100',
    cardCover: 'bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 border-amber-300',
    accent: 'bg-amber-500 hover:bg-amber-600 text-white',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    ring: 'focus:ring-amber-400',
    text: 'text-amber-700',
    primary: '#f59e0b'
  },
  mint: {
    bg: 'from-emerald-50 to-teal-100',
    cardCover: 'bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 border-emerald-300',
    accent: 'bg-emerald-500 hover:bg-emerald-600 text-white',
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    ring: 'focus:ring-emerald-400',
    text: 'text-emerald-700',
    primary: '#10b981'
  },
  sky: {
    bg: 'from-sky-50 to-blue-100',
    cardCover: 'bg-gradient-to-br from-sky-400 via-blue-500 to-sky-600 border-sky-300',
    accent: 'bg-sky-500 hover:bg-sky-600 text-white',
    badge: 'bg-sky-100 text-sky-700 border-sky-200',
    ring: 'focus:ring-sky-400',
    text: 'text-sky-600',
    primary: '#0ea5e9'
  }
};

const BALLOON_COLORS = [
  '#f43f5e', '#ec4899', '#d946ef', '#a855f7', '#6366f1', '#3b82f6', '#0ea5e9', '#06b6d4', 
  '#14b8a6', '#10b981', '#22c55e', '#84cc16', '#eab308', '#f97316'
];

export default function BirthdayCard({ 
  customization, 
  onTriggerConfetti, 
  onTriggerFireworks,
  playPopSound,
  onOpenChange,
  onChangeCustomization,
  onPhotoClick
}: BirthdayCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [candlesLit, setCandlesLit] = useState([true, true, true, true, true]);
  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [isBlown, setIsBlown] = useState(false);

  // Camera State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showFlash, setShowFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  
  const micIntervalRef = useRef<any>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Stop camera stream safely
  const stopCamera = () => {
    setIsCameraActive(false);
  };

  const startCamera = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card from opening
    setCameraError(null);
    setIsCameraActive(true);
  };

  // Manage camera access inside a useEffect to guarantee the video element is mounted and videoRef is bound before acquiring stream
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    
    const initCamera = async () => {
      if (isCameraActive) {
        setCameraError(null);
        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Camera device is not supported or accessible in this browser/iframe context.');
          }

          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 320, height: 240, facingMode: 'user' },
            audio: false
          });

          activeStream = stream;

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(err => {
              console.warn('Video play interrupted:', err);
            });
          } else {
            // Short delay backup in case React has not completed layout ref assignment
            setTimeout(() => {
              if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play().catch(err => console.warn(err));
              }
            }, 80);
          }
        } catch (err: any) {
          console.error('Camera access error:', err);
          let userMsg = 'Permission denied or camera unavailable. Try uploading a photo!';
          // Check if embedded in an iframe (like AI Studio preview)
          if (window.self !== window.top) {
            userMsg = 'Camera access is blocked inside the preview iframe. Please click the "Open in New Tab" button or upload a photo directly!';
          } else if (err.message) {
            userMsg = `Camera access error: ${err.message}. Try uploading a photo directly!`;
          }
          setCameraError(userMsg);
        }
      }
    };

    initCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraActive]);

  const handleCapture = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (countdown !== null) return;

    let count = 3;
    setCountdown(count);
    playPopSound(); // beep/tick sound

    const interval = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        playPopSound();
      } else {
        clearInterval(interval);
        setCountdown(null);
        setShowFlash(true);
        setTimeout(() => setShowFlash(false), 200);
        
        // Capture frame from video ref at full streaming resolution
        const video = videoRef.current;
        if (video) {
          try {
            const canvas = document.createElement('canvas');
            // Use the streaming video's actual resolution, which keeps it high-res and sharp!
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              // Draw the full, uncropped frame from the video feed
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              // High-quality JPEG conversion (0.92) to keep the photo sharp and pristine
              const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
              onChangeCustomization?.({
                customPhoto: dataUrl,
                frameStyle: customization.frameStyle || 'balloons'
              });
              onTriggerConfetti(35);
            }
            stopCamera();
          } catch (captureErr) {
            console.error('Error in capture canvas:', captureErr);
            setCameraError('Capture failed. Please try again or use photo upload!');
          }
        }
      }
    }, 850);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        // Store the original high-resolution base64 string directly - absolutely no compression, cropping, or blurring!
        onChangeCustomization?.({
          customPhoto: result,
          frameStyle: customization.frameStyle || 'balloons'
        });
        onTriggerConfetti(30);
      }
    };
    reader.readAsDataURL(file);
  };

  // Turn off camera on component unmount
  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const renderLiveFrame = (frameStyle: string, isLiveStream = false) => {
    switch (frameStyle) {
      case 'balloons':
        return (
          <div className="absolute inset-0 border-4 border-sky-400/40 pointer-events-none flex flex-col justify-between p-1 z-10">
            <div className="flex justify-between items-start">
              <span className="text-lg md:text-xl animate-bounce" style={{ animationDelay: '0s' }}>🎈</span>
              <span className="text-[9px] text-sky-400 font-extrabold font-mono tracking-wider bg-white/80 backdrop-blur-xs px-1.5 py-0.5 rounded border border-sky-200">PARTY TIME</span>
              <span className="text-lg md:text-xl animate-bounce" style={{ animationDelay: '0.4s' }}>🎈</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-lg md:text-xl animate-bounce" style={{ animationDelay: '0.2s' }}>🎁</span>
              <span className="text-lg md:text-xl animate-bounce" style={{ animationDelay: '0.6s' }}>🎈</span>
            </div>
          </div>
        );
      case 'stars':
        return (
          <div className="absolute inset-0 border-4 border-amber-400/60 pointer-events-none flex flex-col justify-between p-1 z-10 bg-amber-500/5 shadow-[inset_0_0_15px_rgba(245,158,11,0.2)]">
            <div className="flex justify-between items-start">
              <span className="text-lg md:text-xl animate-spin-slow">✨</span>
              <span className="text-xl md:text-2xl -mt-2 animate-pulse">👑</span>
              <span className="text-lg md:text-xl animate-spin-slow">✨</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-lg md:text-xl animate-pulse">⭐</span>
              <span className="text-lg md:text-xl animate-pulse">⭐</span>
            </div>
          </div>
        );
      case 'hearts':
        return (
          <div className="absolute inset-0 border-4 border-rose-400/50 pointer-events-none flex flex-col justify-between p-1 z-10 bg-rose-400/5">
            <div className="flex justify-between items-start">
              <span className="text-lg md:text-xl animate-bounce" style={{ animationDelay: '0s' }}>💖</span>
              <span className="text-[9px] text-rose-500 font-extrabold bg-white/80 backdrop-blur-xs px-1.5 py-0.5 rounded border border-rose-200 uppercase tracking-widest">FOR MY BESTIE</span>
              <span className="text-lg md:text-xl animate-bounce" style={{ animationDelay: '0.3s' }}>💖</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-lg md:text-xl animate-bounce" style={{ animationDelay: '0.1s' }}>🧸</span>
              <span className="text-lg md:text-xl animate-bounce" style={{ animationDelay: '0.4s' }}>💖</span>
            </div>
          </div>
        );
      case 'elegant':
        return (
          <div className="absolute inset-0 border-double border-4 border-pink-400 pointer-events-none flex flex-col justify-between p-1 z-10">
            <div className="flex justify-between items-start">
              <span className="text-lg animate-pulse">🌸</span>
              <span className="font-serif italic text-[11px] text-slate-800 bg-white/90 px-2 py-0.5 rounded shadow-xs border border-pink-200">Best Wishes</span>
              <span className="text-lg animate-pulse">🌸</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-lg animate-pulse">🌹</span>
              <span className="text-lg animate-pulse">🌸</span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };
  
  const style = PALETTE_CLASSES[customization.themeColor] || PALETTE_CLASSES.pink;

  // Handle Card Unfolding Confetti Burst
  const handleOpenCard = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    onOpenChange?.(nextOpen);
    if (nextOpen) {
      setTimeout(() => {
        onTriggerConfetti(80);
      }, 400);
    }
  };

  // Toggle Microphone for Candle Blowing
  const toggleMicrophone = async () => {
    if (micActive) {
      stopMic();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      source.connect(analyser);
      
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      setMicActive(true);
      
      micIntervalRef.current = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const normalized = Math.min(100, Math.round((average / 128) * 100));
        setMicLevel(normalized);
        
        // Trigger blowout if mic average gets quite loud (blowing or clapping)
        if (normalized > 55) {
          blowOutCandlesProcedural();
        }
      }, 100);
      
    } catch (err) {
      console.warn("Microphone access denied or unsupported in iframe", err);
      alert("Microphone access is limited in some browser frame sandboxes. Please use the button or click candles directly to blow them out!");
    }
  };

  const stopMic = () => {
    setMicActive(false);
    setMicLevel(0);
    if (micIntervalRef.current) {
      clearInterval(micIntervalRef.current);
      micIntervalRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
      audioStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopMic();
  }, []);

  // Blow out candles manually
  const blowOutCandlesProcedural = () => {
    setCandlesLit([false, false, false, false, false]);
    setIsBlown(true);
    onTriggerConfetti(100);
    playTadaSynth();
  };

  const resetCandles = () => {
    setCandlesLit([true, true, true, true, true]);
    setIsBlown(false);
  };

  const toggleSingleCandle = (index: number) => {
    const nextCandles = [...candlesLit];
    nextCandles[index] = !nextCandles[index];
    setCandlesLit(nextCandles);

    if (nextCandles[index]) {
      // Lit a candle
    } else {
      // Blew out a candle
      onTriggerConfetti(15);
      // Play a quick soft sound
      playSoftBlowSound();
    }

    // If all are extinguished, play tada
    if (nextCandles.every(c => !c)) {
      setIsBlown(true);
      setTimeout(() => {
        onTriggerConfetti(80);
        playTadaSynth();
      }, 150);
    }
  };

  // Synthesize soft wind blow sound
  const playSoftBlowSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const blowCtx = new AudioCtxClass();
      const noiseBuffer = blowCtx.createBuffer(1, blowCtx.sampleRate * 0.15, blowCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBuffer.length; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const noise = blowCtx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = blowCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, blowCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(10, blowCtx.currentTime + 0.15);
      
      const gain = blowCtx.createGain();
      gain.gain.setValueAtTime(0.08, blowCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, blowCtx.currentTime + 0.15);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(blowCtx.destination);
      noise.start();
    } catch (e) {}
  };

  // Synthesize elegant "Tada!" celebratory chord
  const playTadaSynth = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const tadaCtx = new AudioCtxClass();
      const now = tadaCtx.currentTime;
      
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // F major / C major feel
      
      notes.forEach((freq, idx) => {
        const osc = tadaCtx.createOscillator();
        const gainNode = tadaCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.08, now + idx * 0.04 + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        
        osc.connect(gainNode);
        gainNode.connect(tadaCtx.destination);
        
        osc.start(now);
        osc.stop(now + 1.3);
      });
    } catch (e) {}
  };

  // Spawn balloons logic
  useEffect(() => {
    if (!isOpen) {
      setBalloons([]);
      return;
    }

    // Spawn balloons periodically
    const interval = setInterval(() => {
      if (balloons.length >= 10) return;
      
      const id = Math.random().toString();
      const newBalloon: Balloon = {
        id,
        x: 10 + Math.random() * 80, // percentage width
        y: -100, // starting position (relative bottom)
        color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
        size: 38 + Math.random() * 20,
        speed: 1.2 + Math.random() * 1.5,
        label: ['🎉', '🎂', '🎈', '🎁', '💖', '⭐'][Math.floor(Math.random() * 6)],
        popped: false,
        drift: Math.random() * 360
      };
      
      setBalloons(prev => [...prev, newBalloon]);
    }, 2800);

    return () => clearInterval(interval);
  }, [isOpen, balloons.length]);

  // Balloon floating update animation
  useEffect(() => {
    if (!isOpen || balloons.length === 0) return;

    const timer = setInterval(() => {
      setBalloons(prev => 
        prev
          .map(b => ({
            ...b,
            y: b.y + b.speed,
            drift: b.drift + 0.05
          }))
          // filter out balloons that drift too high (above viewport height, approx 650px)
          .filter(b => b.y < 700)
      );
    }, 30);

    return () => clearInterval(timer);
  }, [isOpen, balloons.length]);

  const handlePopBalloon = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Play synthesized Pop! sound
    playPopSound();

    // Trigger explosive confetti right at mouse cursor
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
    if (parentRect) {
      const clickX = rect.left - parentRect.left + rect.width / 2;
      const clickY = rect.top - parentRect.top + rect.height / 2;
      onTriggerConfetti(25, clickX, clickY);
    }

    setBalloons(prev => prev.filter(b => b.id !== id));
  };

  return (
    <div className="relative w-full flex flex-col items-center">
      {/* Balloon Floating Space Container */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-20">
        <AnimatePresence>
          {balloons.map(b => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, scale: 0.3 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.4 }}
              className="absolute pointer-events-auto cursor-pointer"
              style={{
                left: `${b.x}%`,
                bottom: `${b.y}px`,
                transform: `translateX(${Math.sin(b.drift) * 15}px)`,
                width: b.size,
                height: b.size * 1.25,
              }}
              onClick={(e) => handlePopBalloon(b.id, e)}
              whileHover={{ scale: 1.05 }}
            >
              {/* Balloon Body */}
              <div 
                className="relative w-full h-[80%] rounded-full shadow-md flex items-center justify-center text-white text-base select-none"
                style={{ 
                  backgroundColor: b.color,
                  boxShadow: `inset -8px -12px 15px rgba(0,0,0,0.15), 0 5px 12px rgba(0,0,0,0.1)`,
                }}
              >
                {/* Shine Highlight */}
                <div className="absolute top-2 left-3 w-3.5 h-6 bg-white/30 rounded-full rotate-[15deg] blur-[0.5px]" />
                
                {/* Inner Icon */}
                <span className="scale-110">{b.label}</span>
              </div>
              
              {/* Balloon String Tie / Triangle */}
              <div 
                className="w-0 h-0 mx-auto border-l-[6px] border-r-[6px] border-b-[8px] border-transparent"
                style={{ borderBottomColor: b.color }}
              />
              {/* Hanging String */}
              <div className="w-[1.5px] h-12 bg-black/10 mx-auto rounded" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Primary Card View Assembly */}
      <div className="relative w-full max-w-xl aspect-[1.4/1] md:aspect-[1.5/1] perspective-1000 my-4 md:my-6">
        
        {/* Animated Card Container */}
        <div 
          id="3d-birthday-card"
          className={`relative w-full h-full preserve-3d duration-700 ease-out cursor-pointer ${
            isOpen ? 'rotate-y-180' : ''
          }`}
          onClick={handleOpenCard}
        >
          
          {/* ================= CARD FRONT (OUTSIDE) ================= */}
          <div className="absolute inset-0 w-full h-full rounded-3xl glass-card overflow-hidden shadow-2xl border border-white/50 flex flex-col justify-between p-6 md:p-8 backface-hidden preserve-3d z-10 select-none">
            
            {/* Background Decorative Blobs */}
            <div className={`absolute top-0 right-0 w-56 h-56 rounded-full filter blur-3xl opacity-25 -mr-16 -mt-16 bg-${customization.themeColor}-400 animate-pulse`} />
            <div className={`absolute bottom-0 left-0 w-44 h-44 rounded-full filter blur-3xl opacity-20 -ml-16 -mb-16 bg-pink-400`} />

            {/* Header Badge */}
            <div className="flex justify-between items-start z-10">
              <div className={`px-3 py-1 rounded-full text-xs font-bold font-display uppercase tracking-wider flex items-center gap-1 bg-white/75 shadow-sm border border-white/90 text-pink-600`}>
                <Sparkles className="w-3.5 h-3.5" /> For You
              </div>
              
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-ping" />
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              </div>
            </div>

            {/* Generated Gorgeous Card Artwork OR Camera / Custom Framed Photo */}
            <div className="relative w-full h-36 md:h-48 rounded-2xl overflow-hidden shadow-inner border border-white/40 my-3 z-10 bg-slate-900 flex items-center justify-center">
              
              {isCameraActive ? (
                // CAMERA ACTIVE VIEW
                <div className="absolute inset-0 w-full h-full flex flex-col justify-between bg-slate-950 p-2 z-20" onClick={(e) => e.stopPropagation()}>
                  <div className="relative w-full flex-1 rounded-xl overflow-hidden bg-black flex items-center justify-center">
                    <video 
                      ref={videoRef} 
                      className="w-full h-full object-cover scale-x-[-1]" 
                      playsInline 
                      muted 
                    />
                    
                    {/* Visual Countdown Overlay */}
                    {countdown !== null && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs z-30">
                        <motion.span 
                          key={countdown}
                          initial={{ scale: 0.3, opacity: 0 }}
                          animate={{ scale: 1.2, opacity: 1 }}
                          exit={{ scale: 1.5, opacity: 0 }}
                          transition={{ duration: 0.5 }}
                          className="font-display font-extrabold text-white text-5xl md:text-6xl drop-shadow-lg"
                        >
                          {countdown}
                        </motion.span>
                      </div>
                    )}

                    {/* Shutter Flash Overlay */}
                    {showFlash && (
                      <div className="absolute inset-0 bg-white z-40 animate-fade-out" />
                    )}

                    {/* Camera Frame Preview overlay (real-time!) */}
                    {renderLiveFrame(customization.frameStyle || 'balloons', true)}
                  </div>

                  {/* Camera Action Buttons (Stop, Capture) */}
                  <div className="flex justify-between items-center mt-2 px-1 gap-2">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); stopCamera(); }}
                      className="px-2 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-semibold text-[10px] flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <X className="w-3.5 h-3.5" /> Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleCapture}
                      disabled={countdown !== null}
                      className="px-3 py-1.5 rounded-full bg-red-500 hover:bg-red-600 active:scale-95 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-all animate-pulse"
                    >
                      <Camera className="w-3.5 h-3.5" /> {countdown !== null ? 'Smiling...' : 'Capture!'}
                    </button>

                    {/* Hidden file input for upload backup */}
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileUpload} 
                      className="hidden" 
                    />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                      className="px-2 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-semibold text-[10px] flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <Upload className="w-3.5 h-3.5" /> Upload
                    </button>
                  </div>

                  {/* Camera Error Message */}
                  {cameraError && (
                    <div className="absolute bottom-12 left-2 right-2 p-1.5 rounded-lg bg-red-500/90 text-white text-[10px] text-center font-medium leading-tight">
                      {cameraError}
                    </div>
                  )}
                </div>
              ) : customization.customPhoto ? (
                // CAPTURED CUSTOM PHOTO WITH DECORATIVE FRAME
                <div 
                  className="absolute inset-0 w-full h-full relative group cursor-zoom-in" 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    onPhotoClick?.(); 
                  }}
                  title="Click to view full-screen zoomable photo!"
                >
                  <img
                    src={customization.customPhoto}
                    alt="Birthday Star"
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                  />
                  
                  {/* Decorative Frame Overlay */}
                  {renderLiveFrame(customization.frameStyle || 'balloons')}

                  {/* Action overlays (change frame, remove, recapture) */}
                  <div className="absolute top-2 right-2 flex gap-1 z-30">
                    {/* Frame Selector Dropdown or toggle button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Cycle frameStyle
                        const frames: ('balloons' | 'stars' | 'hearts' | 'elegant' | 'none')[] = ['balloons', 'stars', 'hearts', 'elegant', 'none'];
                        const currentIndex = frames.indexOf(customization.frameStyle || 'balloons');
                        const nextIndex = (currentIndex + 1) % frames.length;
                        onChangeCustomization?.({ frameStyle: frames[nextIndex] });
                        playPopSound();
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-900/70 hover:bg-slate-900/90 border border-white/20 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-all shadow-md"
                      title="Switch Birthday Frame style"
                    >
                      <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" /> Frame: {customization.frameStyle || 'balloons'}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeCustomization?.({ customPhoto: undefined, frameStyle: 'none' });
                        playPopSound();
                      }}
                      className="p-1 rounded-lg bg-red-600/80 hover:bg-red-600 border border-white/20 text-white font-semibold text-[10px] flex items-center justify-center cursor-pointer transition-all shadow-md"
                      title="Remove Custom Photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                // DEFAULT ARTWORK VIEW WITH CAMERA TRIGGER OVERLAY
                <div className="absolute inset-0 w-full h-full relative">
                  <img
                    src={coverImage}
                    alt="Magical Birthday Celebration"
                    className="w-full h-full object-cover transform hover:scale-105 duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/10 to-transparent" />
                  
                  {/* Custom Overlay Title on Artwork */}
                  <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                    <h4 className="font-display font-bold text-white text-base md:text-lg drop-shadow-md tracking-wide max-w-[65%] leading-tight text-left">
                      Wishing You Magic & Endless Joy
                    </h4>

                    {/* Camera Launcher Button Overlay */}
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold text-[10px] flex items-center gap-1 shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer border border-white/20 pointer-events-auto"
                      title="Take or upload a birthday photo!"
                    >
                      <Camera className="w-3.5 h-3.5 animate-pulse" /> + Add Photo
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Cover Info */}
            <div className="flex justify-between items-end z-10">
              <div className="flex items-center">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-slate-400 block font-semibold mb-0.5">Special Greeting for</span>
                  <h1 className="font-display font-extrabold text-2xl md:text-3xl text-slate-800 tracking-tight leading-none truncate max-w-[210px] sm:max-w-[280px]">
                    {customization.friendName}
                  </h1>
                </div>
                
                {/* Secret golden sparkle button for fireworks */}
                <motion.button
                  id="secret-fireworks-trigger"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation(); // Do not open card
                    const rect = e.currentTarget.getBoundingClientRect();
                    const cardEl = document.getElementById('3d-birthday-card');
                    if (cardEl) {
                      const cardRect = cardEl.getBoundingClientRect();
                      const clickX = rect.left - cardRect.left + rect.width / 2;
                      const clickY = rect.top - cardRect.top + rect.height / 2;
                      onTriggerFireworks?.(clickX, clickY);
                    } else {
                      onTriggerFireworks?.();
                    }
                  }}
                  className="p-1 ml-1.5 rounded-full text-amber-400 hover:text-amber-500 hover:scale-125 transition-all cursor-pointer bg-white/40 border border-white/60 shadow-sm"
                  title="A magical secret..."
                  whileTap={{ scale: 0.8 }}
                >
                  <Sparkles className="w-4 h-4 animate-pulse fill-amber-200" />
                </motion.button>
              </div>

              {/* Interaction Call to Action */}
              <div className="relative flex items-center justify-center">
                <motion.div 
                  className={`px-4 py-2 rounded-xl text-xs font-bold font-display shadow-md flex items-center gap-1.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white cursor-pointer`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Gift className="w-4 h-4 animate-bounce" /> Open Card
                </motion.div>
              </div>
            </div>
          </div>

          {/* ================= CARD BACK (INSIDE) ================= */}
          <div className="absolute inset-0 w-full h-full rounded-3xl bg-white/90 backdrop-blur-md shadow-2xl border border-white/60 flex flex-col p-4 md:p-6 rotate-y-180 backface-hidden preserve-3d z-0">
            
            {/* Top Interactive Banner */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-2 mb-2 z-10">
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider font-display uppercase border ${style.badge}`}>
                💖 Birthday Wish Card
              </span>
              
              {/* Back card action */}
              <div 
                className="p-1 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                title="Fold card back"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                  onOpenChange?.(false);
                }}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </div>

            {/* Split Grid for Message & Virtual Cake */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center overflow-hidden">
              
              {/* Left Column (Col 7) - Heartfelt Calligraphy Text */}
              <div className="md:col-span-7 flex flex-col justify-center h-full pr-1 overflow-y-auto">
                <p className="font-serif italic text-sm text-slate-400 mb-0.5">Dearest {customization.friendName},</p>
                
                <blockquote className="font-serif italic font-medium text-slate-700 text-xs md:text-[13px] leading-relaxed border-l-2 border-pink-400 pl-3 py-0.5 my-1.5 text-justify whitespace-pre-line select-text">
                  "{customization.cardMessage}"
                </blockquote>

                <div className="mt-2 text-right">
                  <span className="font-serif italic text-xs text-slate-400">With lots of love,</span>
                  <p className="font-display font-extrabold text-sm text-slate-800 leading-none tracking-tight">
                    — {customization.senderName || "Your Friend"}
                  </p>
                </div>
              </div>

              {/* Right Column (Col 5) - Interactive Virtual Candle Blowing Cake */}
              <div className="md:col-span-5 flex flex-col items-center justify-center p-2 bg-gradient-to-b from-white/85 to-slate-50/50 rounded-2xl border border-white shadow-sm h-full relative">
                
                {/* Cake Title */}
                <div className="text-center mb-1.5">
                  <span className="font-display font-bold text-[11px] text-slate-600 block">
                    {isBlown ? "🎉 Make a Wish! 🎉" : "🎂 Blow out the candles!"}
                  </span>
                  {!isBlown && (
                    <span className="font-mono text-[9px] text-slate-400">Click flames or blow into mic</span>
                  )}
                </div>

                {/* The Virtual Cake & Candles Visualizer */}
                <div className="relative w-full flex-1 flex items-end justify-center min-h-[90px] mb-2">
                  
                  {/* Candlesticks & Flames */}
                  <div className="absolute bottom-[44px] flex gap-2 justify-center items-end z-20 w-full px-2">
                    {candlesLit.map((isLit, idx) => (
                      <div 
                        key={idx} 
                        className="relative flex flex-col items-center cursor-pointer group"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSingleCandle(idx);
                        }}
                      >
                        {/* Glowing Flame */}
                        <AnimatePresence>
                          {isLit && (
                            <motion.div
                              initial={{ scale: 0, y: 5 }}
                              animate={{ scale: 1, y: 0 }}
                              exit={{ scale: 0, opacity: 0 }}
                              className="absolute -top-4 w-2 h-4"
                            >
                              <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse fill-amber-300 drop-shadow-[0_0_6px_rgba(245,158,11,0.8)] filter" />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Candle Body */}
                        <div 
                          className={`w-1.5 h-6 rounded-t-sm shadow-sm ${
                            idx % 2 === 0 
                              ? 'bg-gradient-to-b from-sky-300 to-blue-400' 
                              : 'bg-gradient-to-b from-pink-300 to-rose-400'
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Birthday Cake Drawing */}
                  <div className="relative w-32 h-14 bg-gradient-to-b from-amber-100 to-yellow-50 rounded-t-xl border border-amber-200 shadow-sm flex flex-col items-center justify-between p-1 z-10 overflow-hidden">
                    {/* Pink Frosting Drips */}
                    <div className="w-full flex justify-between absolute top-0 left-0 right-0 h-2 px-1">
                      <div className="w-3 h-3 bg-rose-300 rounded-full -mt-1 shadow-inner" />
                      <div className="w-4 h-4 bg-rose-300 rounded-full -mt-1 shadow-inner" />
                      <div className="w-3.5 h-3 bg-rose-300 rounded-full -mt-1 shadow-inner" />
                      <div className="w-4 h-5 bg-rose-300 rounded-full -mt-1 shadow-inner" />
                      <div className="w-3.5 h-3.5 bg-rose-300 rounded-full -mt-1 shadow-inner" />
                      <div className="w-3 h-2.5 bg-rose-300 rounded-full -mt-1 shadow-inner" />
                    </div>
                    
                    {/* Tiny candles shadow layer */}
                    <div className="w-full h-1 bg-white/45 mt-2" />
                    
                    {/* Cake decorations (berries) */}
                    <div className="flex gap-1.5 mt-auto pb-1 z-10">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    </div>

                    {/* Cake stand base */}
                    <div className="absolute bottom-0 w-28 h-1 bg-slate-200 rounded" />
                  </div>

                </div>

                {/* Cake Interactive Toolbar */}
                <div className="w-full flex items-center justify-between gap-1.5 mt-auto pt-1 border-t border-slate-100">
                  {/* Microphone Blow Controller */}
                  <button
                    id="mic-blow-toggle"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMicrophone();
                    }}
                    className={`p-1.5 rounded-xl border flex items-center justify-center transition-all duration-300 cursor-pointer ${
                      micActive 
                        ? 'bg-rose-50 border-rose-200 text-rose-500 shadow-sm animate-pulse' 
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700'
                    }`}
                    title={micActive ? "Stop listening" : "Blow candles with microphone"}
                  >
                    {micActive ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                  </button>

                  {/* Audio blowout meter */}
                  {micActive && (
                    <div className="flex-1 px-1 flex flex-col justify-center">
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-75 ${
                            micLevel > 45 ? 'bg-amber-400' : 'bg-emerald-400'
                          }`}
                          style={{ width: `${micLevel}%` }}
                        />
                      </div>
                      <span className="font-mono text-[7px] text-slate-400 text-center block mt-0.5">
                        BLOW INTO MIC NOW
                      </span>
                    </div>
                  )}

                  {/* Manual Blow / Reset Trigger */}
                  {!micActive && (
                    <button
                      id="action-blow-reset"
                      onClick={(e) => {
                        e.stopPropagation();
                        isBlown ? resetCandles() : blowOutCandlesProcedural();
                      }}
                      className={`flex-1 py-1 px-2.5 rounded-xl font-display text-[10px] font-bold shadow-sm transition-all border cursor-pointer ${
                        isBlown 
                          ? 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200' 
                          : `${style.accent}`
                      }`}
                    >
                      {isBlown ? "Relight Candles" : "Blow Out Candles"}
                    </button>
                  )}
                </div>
              </div>

            </div>
            
            {/* Pop Instructions overlay warning */}
            {balloons.length > 0 && (
              <div className="absolute bottom-1 right-2 pointer-events-none">
                <span className="font-display font-semibold text-[8px] text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  🎈 Pop balloons for confetti!
                </span>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Floating hints */}
      <p className="font-display font-medium text-[11px] text-slate-400 tracking-wider uppercase mt-1 flex items-center gap-1 animate-pulse">
        <HelpCircle className="w-3.5 h-3.5" /> {isOpen ? "Click card back to fold it closed" : "Click card to unfold it!"}
      </p>
    </div>
  );
}
