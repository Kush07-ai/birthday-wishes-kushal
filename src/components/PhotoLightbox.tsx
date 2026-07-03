import React, { useState, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, X, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PhotoLightboxProps {
  photoUrl: string | null;
  onClose: () => void;
  caption?: string;
}

export default function PhotoLightbox({ photoUrl, onClose, caption }: PhotoLightboxProps) {
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Reset zoom states whenever photo changes or closes
  useEffect(() => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  }, [photoUrl]);

  if (!photoUrl) return null;

  const handleZoomIn = () => setZoomScale(prev => Math.min(prev + 0.5, 5));
  const handleZoomOut = () => {
    setZoomScale(prev => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) {
        setPanOffset({ x: 0, y: 0 }); // reset pan
      }
      return next;
    });
  };
  const handleZoomReset = () => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Drag Panning Events (Mouse)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomScale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomScale <= 1) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Panning Events (Mobile)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoomScale <= 1 || e.touches.length !== 1) return;
    setIsDragging(true);
    const touch = e.touches[0];
    setDragStart({ x: touch.clientX - panOffset.x, y: touch.clientY - panOffset.y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || zoomScale <= 1 || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setPanOffset({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between p-4 md:p-6 select-none"
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
        }}
        tabIndex={0}
      >
        {/* Subtle decorative background sparks */}
        <div className="absolute top-1/4 left-1/10 w-48 h-48 bg-pink-500/10 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/10 w-64 h-64 bg-amber-500/10 rounded-full filter blur-3xl pointer-events-none" />

        {/* TOP BAR CONTROLS */}
        <div className="flex justify-between items-center w-full text-white z-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/10">
              <Star className="w-4 h-4 text-amber-400 animate-pulse fill-amber-300" />
            </div>
            <div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-slate-400 block font-bold leading-none mb-1">
                Premium High-Resolution Keepsake
              </span>
              <h4 className="font-display font-extrabold text-sm tracking-tight text-white leading-none">
                {caption || 'Memory Preview'}
              </h4>
            </div>
          </div>

          {/* Interactive Zoom Controls Row */}
          <div className="flex items-center gap-2">
            {/* Zoom Out */}
            <button
              onClick={handleZoomOut}
              disabled={zoomScale <= 1}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white disabled:opacity-40 transition-colors cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4.5 h-4.5" />
            </button>
            
            {/* Scale Info */}
            <span className="font-mono text-[10px] text-slate-300 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
              {Math.round(zoomScale * 100)}%
            </span>

            {/* Zoom In */}
            <button
              onClick={handleZoomIn}
              disabled={zoomScale >= 5}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white disabled:opacity-40 transition-colors cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4.5 h-4.5" />
            </button>

            {/* Reset */}
            {zoomScale > 1 && (
              <button
                onClick={handleZoomReset}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                title="Reset Zoom"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 hover:scale-105 active:scale-95 text-white transition-all cursor-pointer ml-2 border border-white/10"
              title="Close Zoom Viewer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* MAIN ZOOM STAGE AREA */}
        <div className="flex-1 w-full flex items-center justify-center relative overflow-hidden my-4">
          <div
            className={`max-w-full max-h-[75vh] md:max-h-[82vh] flex items-center justify-center transition-transform duration-75 ${
              zoomScale > 1 ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <motion.img
              src={photoUrl}
              alt="High resolution zoomable visual"
              className="max-w-full max-h-[75vh] md:max-h-[82vh] object-contain rounded-2xl pointer-events-none select-none shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10"
              style={{
                transform: `scale(${zoomScale}) translate(${panOffset.x / zoomScale}px, ${panOffset.y / zoomScale}px)`,
              }}
              referrerPolicy="no-referrer"
              layoutId="lightbox-image"
            />
          </div>
        </div>

        {/* BOTTOM NAVIGATION TIPS BAR */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-2.5 w-full border-t border-white/10 pt-4 z-50">
          <span className="text-[10px] text-slate-500 font-mono">
            Original aspect ratio preserved &bull; No resolution compressing or downscaling
          </span>
          <span className="text-[10px] text-amber-400 font-mono font-medium animate-pulse">
            {zoomScale > 1 ? '👉 Drag or swipe to explore detail' : '✨ Double click/tap or click buttons to zoom in!'}
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
