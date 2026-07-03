import React from 'react';
import { CardCustomization } from '../types';
import { Palette, User, MessageSquare, Heart, RotateCcw, Sparkles, Printer } from 'lucide-react';

interface CardCustomizerProps {
  customization: CardCustomization;
  onChange: (updates: Partial<CardCustomization>) => void;
  onExportPDF?: () => void;
}

const COLOR_THEMES = [
  { key: 'pink', label: 'Sweet Pink', color: 'bg-pink-500' },
  { key: 'purple', label: 'Cosmic Violet', color: 'bg-purple-500' },
  { key: 'gold', label: 'Golden Sunset', color: 'bg-amber-500' },
  { key: 'mint', label: 'Fresh Mint', color: 'bg-emerald-500' },
  { key: 'sky', label: 'Dreamy Sky', color: 'bg-sky-500' }
] as const;

const ORIGINAL_MESSAGE = `Happy Birthday, My Dear Friend! 🎉
May your day be filled with happiness, laughter, success, and unforgettable memories. Thank you for being such an amazing friend. Wishing you good health, great achievements, and endless joy in the year ahead. Have a fantastic birthday and an incredible future!`;

export default function CardCustomizer({ customization, onChange, onExportPDF }: CardCustomizerProps) {
  const handleResetMessage = () => {
    onChange({ cardMessage: ORIGINAL_MESSAGE });
  };

  return (
    <div className="w-full rounded-[32px] glass-card border border-white/60 p-6 md:p-8 shadow-xl flex flex-col gap-4 relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
      
      {/* Title Header */}
      <div className="flex items-center gap-1.5 border-b border-slate-100 pb-3">
        <div className="p-1.5 rounded-lg bg-pink-100 text-pink-600">
          <Palette className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-extrabold text-sm text-slate-700 tracking-tight leading-none">
            Customize Greeting Card
          </h3>
          <span className="font-sans text-[10px] text-slate-400 font-semibold block mt-0.5">
            Tailor the message, signature, and aesthetic theme
          </span>
        </div>
      </div>

      {/* Field: Friend Name */}
      <div className="flex flex-col gap-1">
        <label className="font-sans text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-slate-400" /> Friend's Name
        </label>
        <input
          id="custom-friend-name"
          type="text"
          value={customization.friendName}
          onChange={(e) => onChange({ friendName: e.target.value })}
          maxLength={30}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white/50 text-slate-700 text-xs font-semibold focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all shadow-inner"
          placeholder="e.g. Kushal"
        />
      </div>

      {/* Field: Heartfelt Message */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-center">
          <label className="font-sans text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-slate-400" /> Heartfelt Message
          </label>
          
          {/* Quick restore to official message */}
          <button
            id="reset-greeting-msg"
            onClick={handleResetMessage}
            className="font-sans text-[9px] font-bold text-pink-500 hover:text-pink-600 flex items-center gap-0.5 cursor-pointer"
            title="Restore original birthday message"
          >
            <RotateCcw className="w-2.5 h-2.5" /> Reset Default
          </button>
        </div>
        
        <textarea
          id="custom-card-message"
          rows={5}
          value={customization.cardMessage}
          onChange={(e) => onChange({ cardMessage: e.target.value })}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white/50 text-slate-600 text-xs leading-relaxed focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all shadow-inner resize-none font-serif"
          placeholder="Type your heartfelt birthday wishes..."
        />
      </div>

      {/* Field: Sender Name */}
      <div className="flex flex-col gap-1">
        <label className="font-sans text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <Heart className="w-3.5 h-3.5 text-slate-400" /> Sender's Signature
        </label>
        <input
          id="custom-sender-name"
          type="text"
          value={customization.senderName}
          onChange={(e) => onChange({ senderName: e.target.value })}
          maxLength={35}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white/50 text-slate-700 text-xs font-semibold focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all shadow-inner"
          placeholder="e.g. Your Bestie"
        />
      </div>

      {/* Field: Aesthetics Theme Selection */}
      <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-3">
        <label className="font-sans text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-slate-400" /> Visual Theme Color
        </label>
        
        <div className="flex items-center gap-2 mt-0.5">
          {COLOR_THEMES.map((theme) => {
            const isSelected = customization.themeColor === theme.key;
            return (
              <button
                key={theme.key}
                id={`theme-btn-${theme.key}`}
                onClick={() => onChange({ themeColor: theme.key })}
                className={`w-6.5 h-6.5 rounded-full transition-all flex items-center justify-center relative cursor-pointer ${theme.color} ${
                  isSelected 
                    ? 'ring-2 ring-offset-2 ring-slate-400 scale-110 shadow-sm' 
                    : 'opacity-80 hover:opacity-100 hover:scale-105'
                }`}
                title={theme.label}
              >
                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white block" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Field: Birthday-Themed Frame Selector */}
      {customization.customPhoto && (
        <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-3">
          <label className="font-sans text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-slate-400" /> Decorative Frame Style
          </label>
          <div className="grid grid-cols-5 gap-1 mt-0.5">
            {[
              { key: 'balloons', label: '🎈 Balloons' },
              { key: 'stars', label: '✨ Stars' },
              { key: 'hearts', label: '💖 Hearts' },
              { key: 'elegant', label: '🌸 Elegant' },
              { key: 'none', label: '🚫 None' }
            ].map((frame) => {
              const isSelected = (customization.frameStyle || 'balloons') === frame.key;
              return (
                <button
                  key={frame.key}
                  id={`frame-btn-${frame.key}`}
                  onClick={() => onChange({ frameStyle: frame.key as any })}
                  className={`py-1 rounded-lg border text-[9px] font-bold transition-all text-center cursor-pointer ${
                    isSelected 
                      ? 'bg-pink-50 border-pink-400 text-pink-600 shadow-xs' 
                      : 'border-slate-150 bg-white/40 text-slate-500 hover:bg-white/70'
                  }`}
                  title={frame.label}
                >
                  {frame.label.split(' ')[1]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Printable PDF Keepsake Call-to-Action */}
      {onExportPDF && (
        <div className="mt-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            id="sidebar-pdf-export-btn"
            onClick={onExportPDF}
            className="w-full py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md hover:shadow-lg"
          >
            <Printer className="w-4 h-4 text-pink-400" /> Export Printable Keepsake PDF
          </button>
          <p className="text-center text-[9px] text-slate-400 mt-1.5 leading-snug px-2">
            Generates a high-quality letterhead with your message, signature, photo, and a scannable live playback QR link!
          </p>
        </div>
      )}

    </div>
  );
}
