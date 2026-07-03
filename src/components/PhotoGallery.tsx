import React, { useState, useEffect, useRef } from 'react';
import { Camera, Trash2, Plus, Check } from 'lucide-react';
import coverImage from '../assets/images/birthday_card_cover_1783018554631.jpg';
import lofiImage from '../assets/images/birthday_album_lofi_1783018568867.jpg';

interface PhotoGalleryProps {
  activePhoto: string | undefined;
  onChangePhoto: (photo: string | undefined) => void;
  themeColor: 'pink' | 'purple' | 'gold' | 'mint' | 'sky';
  onPhotoZoom: (url: string, caption: string) => void;
}

interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  isPreset: boolean;
}

export default function PhotoGallery({ activePhoto, onChangePhoto, themeColor, onPhotoZoom }: PhotoGalleryProps) {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const themeAccents = {
    pink: { text: 'text-pink-500', bg: 'bg-pink-500', hover: 'hover:bg-pink-600', ring: 'ring-pink-400', border: 'border-pink-200' },
    purple: { text: 'text-purple-500', bg: 'bg-purple-500', hover: 'hover:bg-purple-600', ring: 'ring-purple-400', border: 'border-purple-200' },
    gold: { text: 'text-amber-500', bg: 'bg-amber-500', hover: 'hover:bg-amber-600', ring: 'ring-amber-400', border: 'border-amber-200' },
    mint: { text: 'text-emerald-500', bg: 'bg-emerald-500', hover: 'hover:bg-emerald-600', ring: 'ring-emerald-400', border: 'border-emerald-200' },
    sky: { text: 'text-sky-500', bg: 'bg-sky-500', hover: 'hover:bg-sky-600', ring: 'ring-sky-400', border: 'border-sky-200' },
  };

  const currentTheme = themeAccents[themeColor] || themeAccents.pink;

  // Initialize Gallery Items (presets + user uploads from localStorage)
  useEffect(() => {
    const presets: GalleryItem[] = [
      { id: 'preset-cover', url: coverImage, caption: 'Magical Celebration Artwork 🎂', isPreset: true },
      { id: 'preset-lofi', url: lofiImage, caption: 'Cozy Lofi Chill Beats 🎧', isPreset: true }
    ];

    try {
      const stored = localStorage.getItem('birthday_gallery_custom_photos');
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        const customItems: GalleryItem[] = parsed.map((url, idx) => ({
          id: `custom-${idx}-${Date.now()}`,
          url,
          caption: `Memory Landmark #${idx + 1} 💖`,
          isPreset: false
        }));
        setGalleryItems([...presets, ...customItems]);
      } else {
        setGalleryItems(presets);
      }
    } catch (e) {
      console.error('Error loading custom gallery photos', e);
      setGalleryItems(presets);
    }
  }, []);

  // Save custom photos helper
  const saveCustomPhotos = (items: GalleryItem[]) => {
    try {
      const customUrls = items.filter(item => !item.isPreset).map(item => item.url);
      localStorage.setItem('birthday_gallery_custom_photos', JSON.stringify(customUrls));
    } catch (e) {
      console.warn('Could not save custom gallery to localStorage', e);
    }
  };

  // Handle high quality photo uploads (no compression, no cropping)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const newItem: GalleryItem = {
          id: `custom-${Date.now()}`,
          url: result,
          caption: `Custom Memory Piece ✨`,
          isPreset: false
        };
        const updated = [...galleryItems, newItem];
        setGalleryItems(updated);
        saveCustomPhotos(updated);
        
        // Auto select newly uploaded photo as card photo
        onChangePhoto(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const itemToDelete = galleryItems.find(item => item.id === id);
    const updated = galleryItems.filter(item => item.id !== id);
    setGalleryItems(updated);
    saveCustomPhotos(updated);

    // If active photo was deleted, fall back
    if (itemToDelete && activePhoto === itemToDelete.url) {
      onChangePhoto(undefined);
    }
  };

  return (
    <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[32px] p-6 shadow-xl relative overflow-hidden flex flex-col gap-4">
      {/* Visual Header Decoration */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-pink-300/10 rounded-full filter blur-xl pointer-events-none" />
      
      <div className="flex justify-between items-center pb-2 border-b border-slate-100/60">
        <div>
          <span className="font-mono text-[9px] font-extrabold text-slate-400 tracking-widest uppercase block mb-0.5">
            📸 Share Memories
          </span>
          <h3 className="font-display font-extrabold text-slate-800 text-sm md:text-base tracking-tight flex items-center gap-1.5">
            Memory Lane Gallery
          </h3>
        </div>

        {/* Upload Button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`px-3 py-1.5 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer ${currentTheme.bg} ${currentTheme.hover}`}
          title="Upload high-res photo"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Add Photo</span>
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handlePhotoUpload}
          accept="image/*"
          className="hidden"
        />
      </div>

      <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
        Upload high-resolution photos with no cropping or downscaling! Click any photo to inspect detail in our interactive zoom-to-pixel lightbox viewer.
      </p>

      {/* Responsive Gallery Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {galleryItems.map((item) => {
          const isActive = activePhoto === item.url;
          return (
            <div
              key={item.id}
              className={`group relative aspect-video rounded-2xl overflow-hidden bg-slate-900 border cursor-pointer transition-all shadow-sm hover:shadow-md hover:scale-[1.02] ${
                isActive ? `border-2 ${currentTheme.ring}` : 'border-slate-100'
              }`}
              onClick={() => onPhotoZoom(item.url, item.caption)}
              title="Click to view full-screen & zoom"
            >
              <img
                src={item.url}
                alt={item.caption}
                className="w-full h-full object-cover select-none"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                <span className="text-[9px] text-white font-bold tracking-tight truncate w-full">
                  {item.caption}
                </span>
              </div>

              {/* Badges and actions */}
              <div className="absolute top-1.5 left-1.5 flex gap-1 z-10">
                {isActive && (
                  <span className={`px-1.5 py-0.5 rounded-md text-[8px] font-bold text-white flex items-center gap-0.5 shadow ${currentTheme.bg}`}>
                    <Check className="w-2.5 h-2.5" /> Selected
                  </span>
                )}
              </div>

              {/* Delete button (for user-added images only) */}
              {!item.isPreset && (
                <button
                  type="button"
                  onClick={(e) => handleDeletePhoto(item.id, e)}
                  className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  title="Delete from gallery"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}

        {/* Quick Add Placeholder Card */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="aspect-video rounded-2xl border-2 border-dashed border-slate-200 hover:border-slate-300 flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-slate-50/50 transition-colors"
        >
          <Plus className="w-5 h-5 text-slate-400 animate-pulse" />
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Add Memory</span>
        </div>
      </div>
    </div>
  );
}
