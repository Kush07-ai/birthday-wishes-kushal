import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Gift, Share2, Copy, Check, X, Twitter, MessageCircle, 
  Facebook, Mail, Heart, Calendar, HelpCircle, QrCode, Printer
} from 'lucide-react';
import { CardCustomization } from './types';
import ConfettiCanvas, { ConfettiCanvasRef } from './components/ConfettiCanvas';
import BirthdayCard from './components/BirthdayCard';
import MusicPlayer from './components/MusicPlayer';
import CardCustomizer from './components/CardCustomizer';
import CountdownWidget from './components/CountdownWidget';
import TeddyBearGift from './components/TeddyBearGift';
import PhotoGallery from './components/PhotoGallery';
import QRCodeKeepsake from './components/QRCodeKeepsake';
import PhotoLightbox from './components/PhotoLightbox';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import coverImage from './assets/images/birthday_card_cover_1783018554631.jpg';

const THEME_ACCENTS: Record<string, { bg: string; text: string; button: string; border: string }> = {
  pink: {
    bg: 'from-[#FFF5F5] via-[#FFF0F6] to-[#F3F0FF]',
    text: 'text-pink-600',
    button: 'bg-pink-500 hover:bg-pink-600 focus:ring-pink-400 shadow-pink-100/50',
    border: 'border-white/60'
  },
  purple: {
    bg: 'from-[#F3F0FF] via-[#F8F0FC] to-[#EDF2FF]',
    text: 'text-purple-600',
    button: 'bg-purple-500 hover:bg-purple-600 focus:ring-purple-400 shadow-purple-100/50',
    border: 'border-white/60'
  },
  gold: {
    bg: 'from-[#FFFDF0] via-[#FFF7E6] to-[#FFF0F6]',
    text: 'text-amber-700',
    button: 'bg-amber-500 hover:bg-amber-600 focus:ring-amber-400 shadow-amber-100/50',
    border: 'border-white/60'
  },
  mint: {
    bg: 'from-[#F0FDF4] via-[#E6FCF5] to-[#EBFBFF]',
    text: 'text-emerald-700',
    button: 'bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-400 shadow-emerald-100/50',
    border: 'border-white/60'
  },
  sky: {
    bg: 'from-[#F0F9FF] via-[#E6F4EA] to-[#F3F0FF]',
    text: 'text-sky-600',
    button: 'bg-sky-500 hover:bg-sky-600 focus:ring-sky-400 shadow-sky-100/50',
    border: 'border-white/60'
  }
};

const DEFAULT_MESSAGE = `Happy Birthday, My Dear Friend! 🎉
May your day be filled with happiness, laughter, success, and unforgettable memories. Thank you for being such an amazing friend. Wishing you good health, great achievements, and endless joy in the year ahead. Have a fantastic birthday and an incredible future!`;

export default function App() {
  // Helper to parse initial customization from URL search query parameters
  const getInitialCustomization = (): CardCustomization => {
    try {
      const params = new URLSearchParams(window.location.search);
      const nameParam = params.get('name');
      const msgParam = params.get('msg');
      const themeParam = params.get('theme');
      const senderParam = params.get('sender');
      const photoParam = params.get('photo');
      const frameParam = params.get('frame');

      let savedLocalPhoto = '';
      try {
        savedLocalPhoto = localStorage.getItem('birthday_wishes_saved_photo') || '';
      } catch (e) {
        console.warn('LocalStorage error', e);
      }

      return {
        friendName: nameParam || 'My Dear Friend',
        cardMessage: msgParam || DEFAULT_MESSAGE,
        themeColor: (themeParam as any) || 'pink',
        senderName: senderParam || 'Your Special Friend',
        customPhoto: photoParam || savedLocalPhoto || undefined,
        frameStyle: (frameParam as any) || (savedLocalPhoto ? 'balloons' : 'none')
      };
    } catch {
      return {
        friendName: 'My Dear Friend',
        cardMessage: DEFAULT_MESSAGE,
        themeColor: 'pink',
        senderName: 'Your Special Friend',
        frameStyle: 'none'
      };
    }
  };

  const [customization, setCustomization] = useState<CardCustomization>(getInitialCustomization);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  
  // Global Lightbox States for Full-Screen Zoom Viewer
  const [viewingPhotoUrl, setViewingPhotoUrl] = useState<string | null>(null);
  const [viewingPhotoCaption, setViewingPhotoCaption] = useState<string>('');
  
  const confettiRef = useRef<ConfettiCanvasRef>(null);

  const themeStyle = THEME_ACCENTS[customization.themeColor] || THEME_ACCENTS.pink;

  const handleCustomizationChange = (updates: Partial<CardCustomization>) => {
    setCustomization(prev => {
      const next = { ...prev, ...updates };
      try {
        if ('customPhoto' in updates) {
          if (updates.customPhoto) {
            localStorage.setItem('birthday_wishes_saved_photo', updates.customPhoto);
          } else {
            localStorage.removeItem('birthday_wishes_saved_photo');
          }
        }
      } catch (e) {
        console.warn('Could not save customPhoto to localStorage', e);
      }
      return next;
    });
  };

  // Helper to construct dynamic shareable URL with state encoded
  const getShareUrl = () => {
    try {
      const baseUrl = window.location.origin + window.location.pathname;
      const params = new URLSearchParams();
      params.set('name', customization.friendName);
      params.set('msg', customization.cardMessage);
      params.set('theme', customization.themeColor);
      params.set('sender', customization.senderName);
      // Only serialize the custom photo if it is a standard URL/relative path and not a massive base64 data URL
      if (customization.customPhoto && !customization.customPhoto.startsWith('data:')) {
        params.set('photo', customization.customPhoto);
      }
      if (customization.frameStyle) {
        params.set('frame', customization.frameStyle);
      }
      return `${baseUrl}?${params.toString()}`;
    } catch {
      return window.location.href;
    }
  };

  const getThemeHexColor = () => {
    switch (customization.themeColor) {
      case 'purple': return '#7c3aed';
      case 'gold': return '#d97706';
      case 'mint': return '#059669';
      case 'sky': return '#0284c7';
      default: return '#db2777';
    }
  };

  // Generate dynamic QR code whenever customization updates
  useEffect(() => {
    const shareUrl = getShareUrl();
    QRCode.toDataURL(shareUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: getThemeHexColor(),
        light: '#ffffff'
      }
    })
      .then(url => {
        setQrCodeDataUrl(url);
      })
      .catch(err => {
        console.error('Error generating QR code:', err);
      });
  }, [customization]);

  // Export card as a gorgeous, pretty-formatted PDF printable keepsake
  const exportCardToPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const theme = customization.themeColor;
      
      // Color Palette Mappings for standard PDF rendering
      const THEME_RGBS: Record<string, { r: number; g: number; b: number; hex: string }> = {
        pink: { r: 236, g: 72, b: 153, hex: '#ec4899' },
        purple: { r: 139, g: 92, b: 246, hex: '#8b5cf6' },
        gold: { r: 245, g: 158, b: 11, hex: '#f59e0b' },
        mint: { r: 16, g: 185, b: 129, hex: '#10b981' },
        sky: { r: 14, g: 165, b: 233, hex: '#0ea5e9' }
      };

      const BG_RGBS: Record<string, { r: number; g: number; b: number }> = {
        pink: { r: 255, g: 245, b: 245 },
        purple: { r: 243, g: 240, b: 255 },
        gold: { r: 255, g: 251, b: 235 },
        mint: { r: 240, g: 253, b: 244 },
        sky: { r: 240, g: 249, b: 255 }
      };

      const primaryRgb = THEME_RGBS[theme] || THEME_RGBS.pink;
      const bgRgb = BG_RGBS[theme] || BG_RGBS.pink;

      // 1. Fill beautiful pastel background
      doc.setFillColor(bgRgb.r, bgRgb.g, bgRgb.b);
      doc.rect(0, 0, 210, 297, 'F');

      // 2. Double-line decorative border
      doc.setDrawColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.setLineWidth(1.5);
      doc.rect(8, 8, 194, 281, 'S');

      doc.setLineWidth(0.5);
      doc.rect(10.5, 10.5, 189, 276, 'S');

      // 3. Top Header block
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(115, 125, 140);
      doc.text('A SPECIAL PRINTABLE BIRTHDAY KEEPSAKE', 105, 24, { align: 'center' });

      // Happy Birthday text
      doc.setFontSize(28);
      doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.text('HAPPY BIRTHDAY!', 105, 38, { align: 'center' });

      // Friend's Name
      doc.setFontSize(22);
      doc.setTextColor(30, 41, 59); // dark charcoal Slate-800
      doc.text(customization.friendName, 105, 49, { align: 'center' });

      // Decorative divider
      doc.setDrawColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.setLineWidth(0.6);
      doc.line(70, 56, 140, 56);
      
      // Little diamond in the center of the divider
      doc.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.triangle(105, 54.5, 103, 56, 107, 56, 'F');
      doc.triangle(105, 57.5, 103, 56, 107, 56, 'F');

      // 4. Centerpiece (Custom Photo OR Styled Cake)
      const photoY = 64;
      if (customization.customPhoto) {
        // Render user photo
        const pWidth = 105;
        const pHeight = 70;
        const pX = (210 - pWidth) / 2;
        
        // Draw elegant photo border shadow
        doc.setFillColor(230, 230, 230);
        doc.rect(pX + 1.5, photoY + 1.5, pWidth, pHeight, 'F');

        // Draw photo frame background
        doc.setFillColor(255, 255, 255);
        doc.rect(pX, photoY, pWidth, pHeight, 'F');

        // Add the image
        try {
          doc.addImage(customization.customPhoto, 'JPEG', pX + 3, photoY + 3, pWidth - 6, pHeight - 6);
        } catch (imgError) {
          console.error('Error adding custom photo to PDF:', imgError);
          // Fallback box with nice placeholder message
          doc.setFillColor(248, 250, 252);
          doc.rect(pX + 3, photoY + 3, pWidth - 6, pHeight - 6, 'F');
          doc.setTextColor(148, 163, 184);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(11);
          doc.text('[ Photo Keepsake Box ]', 105, photoY + pHeight/2, { align: 'center' });
        }

        // Draw frame overlays depending on frameStyle
        const frame = customization.frameStyle || 'balloons';
        doc.setDrawColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
        doc.setLineWidth(1.2);
        doc.rect(pX + 1.5, photoY + 1.5, pWidth - 3, pHeight - 3, 'S');

        if (frame === 'balloons') {
          // Draw colorful balloon/confetti circles around the photo
          doc.setFillColor(244, 63, 94); // Rose
          doc.circle(pX, photoY, 3, 'F');
          doc.setFillColor(14, 165, 233); // Sky
          doc.circle(pX + pWidth, photoY, 3, 'F');
          doc.setFillColor(234, 179, 8); // Yellow
          doc.circle(pX, photoY + pHeight, 3.5, 'F');
          doc.setFillColor(16, 185, 129); // Green
          doc.circle(pX + pWidth, photoY + pHeight, 3, 'F');
        } else if (frame === 'stars') {
          // Draw diamond stars
          const drawStar = (cx: number, cy: number) => {
            doc.setFillColor(245, 158, 11); // Amber
            doc.triangle(cx, cy - 2, cx - 1.5, cy, cx + 1.5, cy, 'F');
            doc.triangle(cx, cy + 2, cx - 1.5, cy, cx + 1.5, cy, 'F');
          };
          drawStar(pX, photoY);
          drawStar(pX + pWidth/2, photoY - 3);
          drawStar(pX + pWidth, photoY);
          drawStar(pX, photoY + pHeight);
          drawStar(pX + pWidth, photoY + pHeight);
        } else if (frame === 'hearts') {
          const drawHeartShape = (cx: number, cy: number) => {
            doc.setFillColor(225, 29, 72); // Rose-600
            doc.circle(cx - 1, cy, 1.2, 'F');
            doc.circle(cx + 1, cy, 1.2, 'F');
            doc.triangle(cx, cy + 2.5, cx - 2.1, cy + 0.4, cx + 2.1, cy + 0.4, 'F');
          };
          drawHeartShape(pX, photoY);
          drawHeartShape(pX + pWidth/2, photoY - 3);
          drawHeartShape(pX + pWidth, photoY);
          drawHeartShape(pX, photoY + pHeight);
          drawHeartShape(pX + pWidth, photoY + pHeight);
        } else if (frame === 'elegant') {
          doc.setDrawColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
          doc.setLineWidth(0.4);
          doc.rect(pX - 1.5, photoY - 1.5, pWidth + 3, pHeight + 3, 'S');
        }
      } else {
        // Render a beautiful stylized birthday cake
        const cakeX = 75;
        const cakeBaseY = 135;
        
        // Cake plate / table line
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(1.5);
        doc.line(cakeX - 15, cakeBaseY, cakeX + 75, cakeBaseY);

        // Bottom tier
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
        doc.setLineWidth(1);
        doc.rect(cakeX, cakeBaseY - 24, 60, 24, 'FD');

        // Decorative icing border
        doc.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
        doc.rect(cakeX, cakeBaseY - 24, 60, 4, 'F');

        // Cake sprinkles
        const sprColors = [
          { r: 239, g: 68, b: 68 }, // red
          { r: 59, g: 130, b: 246 }, // blue
          { r: 16, g: 185, b: 129 }, // green
          { r: 245, g: 158, b: 11 }  // amber
        ];
        sprColors.forEach((col, idx) => {
          doc.setFillColor(col.r, col.g, col.b);
          doc.rect(cakeX + 8 + idx * 13, cakeBaseY - 14, 3.5, 1.2, 'F');
          doc.rect(cakeX + 14 + idx * 13, cakeBaseY - 8, 1.2, 3.5, 'F');
        });

        // Middle tier
        doc.setFillColor(255, 255, 255);
        doc.rect(cakeX + 10, cakeBaseY - 44, 40, 20, 'FD');
        doc.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
        doc.rect(cakeX + 10, cakeBaseY - 44, 40, 3, 'F');

        sprColors.slice(0, 3).forEach((col, idx) => {
          doc.setFillColor(col.r, col.g, col.b);
          doc.rect(cakeX + 18 + idx * 11, cakeBaseY - 33, 3, 1, 'F');
        });

        // Top Candle stick
        doc.setDrawColor(148, 163, 184);
        doc.setLineWidth(1.2);
        
        const drawCandleAndFlame = (cx: number, topY: number) => {
          doc.line(cx, topY, cx, topY - 8);
          // Draw warm glow flame
          doc.setFillColor(245, 158, 11);
          doc.triangle(cx, topY - 12, cx - 1.5, topY - 9, cx + 1.5, topY - 9, 'F');
        };

        drawCandleAndFlame(cakeX + 22, cakeBaseY - 44);
        drawCandleAndFlame(cakeX + 30, cakeBaseY - 44);
        drawCandleAndFlame(cakeX + 38, cakeBaseY - 44);

        // Add floatable balloon side graphics for Whimsical feel
        const drawWhimsicalBalloon = (bx: number, by: number, bcol: { r: number, g: number, b: number }) => {
          doc.setFillColor(bcol.r, bcol.g, bcol.b);
          doc.circle(bx, by, 7, 'F');
          doc.triangle(bx, by + 7, bx - 1.5, by + 9.5, bx + 1.5, by + 9.5, 'F');
          doc.setDrawColor(180, 180, 180);
          doc.setLineWidth(0.3);
          doc.line(bx, by + 9.5, bx - 2, by + 28);
        };

        drawWhimsicalBalloon(45, 95, { r: 244, g: 63, b: 94 }); // Rose
        drawWhimsicalBalloon(165, 102, { r: 14, g: 165, b: 233 }); // Sky
      }

      // 5. Heartwarming message box
      const msgY = 154;
      doc.setFillColor(255, 255, 255, 0.7); // semi transparent bright background
      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.5);
      doc.rect(20, msgY, 170, 56, 'FD');

      // Decorative corner brackets for the message box
      doc.setDrawColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.setLineWidth(1);
      // Top-Left corner bracket
      doc.line(18, msgY - 2, 26, msgY - 2);
      doc.line(18, msgY - 2, 18, msgY + 6);
      // Bottom-Right corner bracket
      doc.line(192, msgY + 58, 184, msgY + 58);
      doc.line(192, msgY + 58, 192, msgY + 50);

      // Render the cardMessage beautifully formatted
      doc.setFont('times', 'italic');
      doc.setFontSize(13);
      doc.setTextColor(51, 65, 85); // Slate-700
      
      const wrappedText = doc.splitTextToSize(`"${customization.cardMessage}"`, 154);
      // Center wrapped lines inside the box
      let textLineY = msgY + 14;
      const lineHeight = 6.5;
      const maxLines = 6;
      wrappedText.slice(0, maxLines).forEach((line: string) => {
        doc.text(line, 105, textLineY, { align: 'center' });
        textLineY += lineHeight;
      });

      // 6. Sign-off block
      const sigY = 222;
      doc.setFont('times', 'italic');
      doc.setFontSize(11);
      doc.setTextColor(100, 116, 139); // Slate-500
      doc.text('With endless love, joy, and warm wishes from:', 105, sigY, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.text(customization.senderName, 105, sigY + 8, { align: 'center' });

      // 7. Interactive QR Code integration (Scan to load live)
      const footerY = 246;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(20, footerY, 190, footerY);

      // Check if we have qrCodeDataUrl (or general placeholder)
      const finalQr = qrCodeDataUrl || undefined;
      const qrSize = 24;
      const qrX = 22;
      const qrContentY = footerY + 5;

      if (finalQr) {
        try {
          doc.addImage(finalQr, 'PNG', qrX, qrContentY, qrSize, qrSize);
        } catch (qrErr) {
          console.error('Error rendering QR image on PDF:', qrErr);
        }
      } else {
        // Draw a placeholder QR box
        doc.setDrawColor(180, 180, 180);
        doc.setLineWidth(0.5);
        doc.rect(qrX, qrContentY, qrSize, qrSize, 'S');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(180, 180, 180);
        doc.text('QR Code', qrX + qrSize/2, qrContentY + qrSize/2 + 1, { align: 'center' });
      }

      // QR info text
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text('SCAN TO EXPERIENCE IT LIVE!', qrX + qrSize + 5, qrContentY + 5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      const subLines = [
        'Scan this barcode using your smartphone camera to load the 3D card.',
        'Watch the colorful confetti fly, blow out virtual birthday candles, and',
        'enjoy the synchronized, magical music playlist compiled just for you!'
      ];
      subLines.forEach((sl, sIdx) => {
        doc.text(sl, qrX + qrSize + 5, qrContentY + 10 + (sIdx * 4));
      });

      // Bottom stamp of authenticity
      doc.setFont('monospace', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184); // Slate-400
      const currentYear = new Date().getFullYear();
      doc.text(`PRINTABLE KEEPSAKE • © ${currentYear} BIRTHDAY WISHES • ALL RIGHTS RESERVED`, 105, 283, { align: 'center' });

      // Trigger download
      const filename = `keepsake-${customization.friendName.replace(/\s+/g, '-').toLowerCase()}.pdf`;
      doc.save(filename);
      triggerConfettiBurst(60);
    } catch (err) {
      console.error('Failed to export PDF keepsake:', err);
    }
  };

  // Trigger global confetti sparkles
  const triggerConfettiBurst = (count = 50, x?: number, y?: number) => {
    confettiRef.current?.triggerBurst(count, x, y);
  };

  // Trigger global firework explosion sparkles
  const triggerFireworksBurst = (x?: number, y?: number) => {
    confettiRef.current?.triggerFireworks(x, y);
  };

  const handlePlayPopSound = () => {
    confettiRef.current?.playPopSound();
  };

  const handleCardOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      // 1. Launch nice confetti burst
      triggerConfettiBurst(120);
      
      // 2. Launch spectacular multi-colored fireworks
      setTimeout(() => {
        triggerFireworksBurst();
      }, 550);

      // 3. Dispatch the global custom event so the music player auto-starts and teddy bear glows/spawns floating hearts!
      window.dispatchEvent(new Event('birthday-card-opened'));
    }
  };

  const handleCopyLink = () => {
    const shareUrl = getShareUrl();
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Predefined share messaging
  const shareText = `Check out this beautiful interactive Birthday Greeting Card & Music Player I made for ${customization.friendName}! 🎂🎉`;

  return (
    <div className={`min-h-screen relative overflow-x-hidden transition-all duration-1000 bg-gradient-to-tr ${themeStyle.bg} pb-10`}>
      
      {/* Immersive Confetti Overlay Layer */}
      <ConfettiCanvas ref={confettiRef} themeColor={customization.themeColor} />

      {/* Floating Sparkly ambient background decorators */}
      <div className="absolute top-24 left-1/12 w-64 h-64 bg-pink-300/10 rounded-full filter blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute bottom-24 right-1/12 w-80 h-80 bg-amber-200/10 rounded-full filter blur-3xl animate-pulse pointer-events-none" />
      
      {/* Header Block bar */}
      <header className="relative max-w-7xl mx-auto px-4 py-4 md:py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2 select-none">
          <motion.div 
            className="w-9 h-9 rounded-xl bg-white shadow flex items-center justify-center border border-white/60"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          >
            <span className="text-xl">🍰</span>
          </motion.div>
          <div>
            <h2 className="font-display font-extrabold text-slate-800 text-sm md:text-base leading-none tracking-tight">
              Birthday Wishes
            </h2>
            <span className="font-mono text-[9px] font-extrabold text-slate-400 tracking-wider block mt-0.5 uppercase">
              Interactive Card & Playlist
            </span>
          </div>
        </div>

        {/* Header Toolbar (confetti spray + share) */}
        <div className="flex items-center gap-2">
          {/* Confetti Spray Button */}
          <button
            id="trigger-top-confetti"
            onClick={() => triggerConfettiBurst(70)}
            className="p-2 rounded-xl bg-white/75 hover:bg-white border border-white/90 shadow-sm text-amber-500 hover:text-amber-600 transition-all cursor-pointer flex items-center justify-center"
            title="Spray Confetti Sparkles"
          >
            <Sparkles className="w-4 h-4 animate-spin-slow" />
          </button>

          {/* Export Keepsake PDF Button */}
          <button
            id="export-keepsake-pdf-header"
            onClick={exportCardToPDF}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 shadow-md text-xs font-bold font-display flex items-center gap-1.5 cursor-pointer text-slate-700 transition-all active:scale-95"
            title="Download printable high-quality PDF keepsake!"
          >
            <Printer className={`w-4 h-4 ${themeStyle.text}`} /> Print Keepsake
          </button>

          {/* Social Share Launcher */}
          <button
            id="social-share-card"
            onClick={() => setIsShareModalOpen(true)}
            className={`px-4 py-2 rounded-xl shadow-md text-xs font-bold font-display flex items-center gap-1.5 cursor-pointer text-white ${themeStyle.button}`}
          >
            <Share2 className="w-4 h-4" /> Share Card
          </button>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="relative max-w-7xl mx-auto px-4 z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mt-2">
        
        {/* Left/Middle Column (Interactive Card & Settings - 7/12 layout) */}
        <div className="lg:col-span-7 flex flex-col gap-6 w-full">
          {/* Bento Block 1: Folding interactive Card */}
          <div className="w-full bg-white/40 backdrop-blur-xl border border-white/60 rounded-[32px] p-6 md:p-8 flex flex-col items-center relative overflow-hidden shadow-xl transition-all duration-300 hover:shadow-2xl">
            {/* Decoration: Balloons (inspired by Design HTML) */}
            <div className="absolute -top-3 -right-3 flex space-x-2 opacity-65 pointer-events-none select-none">
              <div className="w-10 h-14 bg-pink-400/40 rounded-full flex flex-col items-center animate-bounce" style={{ animationDuration: '4s' }}>
                <div className="w-[1px] h-8 bg-pink-300/60 mt-14"></div>
              </div>
              <div className="w-8 h-11 bg-yellow-400/40 rounded-full mt-2 flex flex-col items-center animate-bounce" style={{ animationDuration: '5s' }}>
                <div className="w-[1px] h-6 bg-yellow-300/60 mt-11"></div>
              </div>
            </div>

            <span className="font-mono text-[9px] font-extrabold text-slate-400 tracking-widest uppercase mb-2 block relative z-10">
              🎉 3D Folding Interactive Birthday Card
            </span>
            
            <div className="w-full relative z-10">
              <BirthdayCard 
                customization={customization} 
                onTriggerConfetti={triggerConfettiBurst}
                onTriggerFireworks={triggerFireworksBurst}
                playPopSound={handlePlayPopSound}
                onOpenChange={handleCardOpenChange}
                onChangeCustomization={handleCustomizationChange}
                onPhotoClick={() => {
                  if (customization.customPhoto) {
                    setViewingPhotoUrl(customization.customPhoto);
                    setViewingPhotoCaption(`${customization.friendName}'s Special Birthday Moment 💖`);
                  }
                }}
              />
            </div>

            {/* Confetti decoration in the corner */}
            <div className="absolute bottom-4 right-6 flex space-x-1.5 opacity-55 pointer-events-none select-none">
              <div className="w-2 h-2 bg-blue-400 rotate-45"></div>
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
              <div className="w-2 h-2 bg-green-400"></div>
            </div>
          </div>

          {/* Bento Block 2: Live card Customizer */}
          <CardCustomizer 
            customization={customization} 
            onChange={handleCustomizationChange} 
            onExportPDF={exportCardToPDF}
          />

          {/* Bento Block 3: Memory Lane Photo Gallery */}
          <PhotoGallery
            activePhoto={customization.customPhoto}
            onChangePhoto={(photo) => handleCustomizationChange({ customPhoto: photo })}
            themeColor={customization.themeColor}
            onPhotoZoom={(url, caption) => {
              setViewingPhotoUrl(url);
              setViewingPhotoCaption(caption);
            }}
          />
        </div>

        {/* Right Column (Glassmorphism music player + Bento widgets - 5/12 layout) */}
        <div className="lg:col-span-5 w-full flex flex-col gap-6">
          <MusicPlayer themeColor={customization.themeColor} />

          <CountdownWidget 
            themeColor={customization.themeColor}
            friendName={customization.friendName}
          />

          {/* Premium Birthday QR Code Keepsake Section */}
          <QRCodeKeepsake
            friendName={customization.friendName}
            senderName={customization.senderName}
            shareUrl={getShareUrl()}
            themeColor={customization.themeColor}
          />

          {/* Virtual Teddy Bear Gift Section */}
          <TeddyBearGift themeColor={customization.themeColor} />

          {/* Sub-grid with Bento widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Cake & Wishes Card */}
            <div className="bg-amber-50/60 backdrop-blur-xl rounded-[32px] p-6 flex flex-col items-center justify-center border border-white/60 shadow-lg relative overflow-hidden group hover:shadow-lg transition-all duration-300">
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-200/20 rounded-full filter blur-xl" />
              <span className="text-5xl mb-2.5 animate-bounce select-none" style={{ animationDuration: '3s' }}>🎂</span>
              <p className="text-xs font-bold text-amber-800 font-display">Make a Wish!</p>
              <div className="flex mt-2.5 space-x-1.5">
                <div className="w-1.5 h-4 bg-amber-400 rounded-full animate-pulse"></div>
                <div className="w-1.5 h-4 bg-orange-300 rounded-full"></div>
                <div className="w-1.5 h-4 bg-amber-400 rounded-full animate-pulse"></div>
              </div>
              <p className="text-[9px] text-amber-600/80 font-medium text-center mt-2 leading-tight">
                "Have a fantastic birthday and an incredible future!"
              </p>
            </div>

            {/* Confetti Launcher Card */}
            <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-[32px] p-6 flex flex-col justify-between text-white shadow-lg relative overflow-hidden group hover:shadow-xl transition-all duration-300">
              {/* Confetti background shapes decoration */}
              <div className="absolute -top-6 -right-6 w-16 h-16 bg-white/10 rounded-full rotate-45 group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute -bottom-8 -left-8 w-20 h-20 bg-black/10 rounded-full group-hover:scale-110 transition-transform duration-500" />
              
              <div>
                <h4 className="font-display font-bold text-sm leading-tight">Confetti Spray</h4>
                <p className="text-[9px] text-pink-100 opacity-80 mt-1 leading-snug">
                  Blast colorful birthday sparkles over your screen!
                </p>
              </div>
              
              <button 
                id="bento-confetti-btn"
                onClick={() => triggerConfettiBurst(80)}
                className="w-full mt-4 py-2 bg-white text-pink-600 hover:bg-pink-50 rounded-2xl flex items-center justify-center space-x-1.5 transition-all font-display font-bold text-[10px] shadow-md cursor-pointer active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Spray Sparkles</span>
              </button>
            </div>
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="relative max-w-7xl mx-auto text-center px-4 mt-12 z-10 select-none">
        <p className="font-sans text-[10px] font-semibold text-slate-400 uppercase tracking-widest flex items-center justify-center gap-1">
          Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" /> for My Special Friend
        </p>
      </footer>

      {/* ================= SOCIAL SHARE MODAL OVERLAY ================= */}
      <AnimatePresence>
        {isShareModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 max-w-md w-full relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal sparkles decoration */}
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-pink-500 via-purple-500 to-amber-500" />
              
              {/* Close Button */}
              <button
                id="close-share-modal"
                onClick={() => setIsShareModalOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col items-center text-center mt-2">
                <div className="w-12 h-12 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-500 mb-3.5">
                  <Share2 className="w-6 h-6" />
                </div>
                
                <h3 className="font-display font-extrabold text-xl text-slate-800 tracking-tight leading-none mb-1">
                  Share Birthday Wishes
                </h3>
                <p className="font-sans text-xs text-slate-400 max-w-[280px]">
                  Share this delightful, musical interactive card directly with your bestie!
                </p>
              </div>

              {/* Social card mockup preview */}
              <div className="my-5 p-3 rounded-2xl border border-slate-100 bg-slate-50 text-left relative overflow-hidden flex items-center gap-3">
                <img
                  src={coverImage}
                  alt="Birthday Card cover preview"
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <span className="font-mono text-[8px] font-bold text-pink-500 uppercase tracking-wider block leading-none">
                    PREVIEW CARD FOR
                  </span>
                  <p className="font-display font-extrabold text-sm text-slate-800 truncate leading-tight mt-1">
                    Happy Birthday, {customization.friendName}! 🎉
                  </p>
                  <p className="font-serif italic text-[10px] text-slate-400 truncate leading-none mt-0.5">
                    "{customization.cardMessage}"
                  </p>
                </div>
              </div>

              {/* Link copy paste box */}
              <div className="flex flex-col gap-1.5 mb-4">
                <span className="font-sans text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Copy share URL link
                </span>
                <div className="flex items-center gap-1.5 bg-slate-50 rounded-xl border border-slate-100 p-1">
                  <input
                    type="text"
                    readOnly
                    value={getShareUrl()}
                    className="flex-1 bg-transparent border-none text-slate-500 text-xs px-2 focus:outline-none truncate font-mono select-all"
                  />
                  <button
                    id="copy-card-link"
                    onClick={handleCopyLink}
                    className="p-2 rounded-lg bg-white border border-slate-100 shadow-sm text-slate-500 hover:text-pink-500 transition-colors flex items-center justify-center cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Dynamic QR Code Bento Block */}
              <div className="mb-5 p-4 rounded-2xl border border-pink-100/60 bg-pink-50/20 flex flex-col sm:flex-row items-center gap-4">
                <div className="relative bg-white p-2 rounded-2xl border border-pink-100/40 shadow-sm flex items-center justify-center shrink-0 w-24 h-24 overflow-hidden">
                  {qrCodeDataUrl ? (
                    <img 
                      src={qrCodeDataUrl} 
                      alt="Birthday Card QR Code" 
                      className="w-20 h-20 select-none object-contain"
                    />
                  ) : (
                    <div className="w-20 h-20 flex items-center justify-center text-slate-300">
                      <QrCode className="w-7 h-7 animate-pulse" />
                    </div>
                  )}
                  {/* Small overlay emoji at the center of the QR code */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full shadow border border-pink-100/50 flex items-center justify-center text-[10px]">
                    🎁
                  </div>
                </div>
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <span className={`font-mono text-[9px] font-extrabold ${themeStyle.text} uppercase tracking-wider block`}>
                    Camera Scan QR
                  </span>
                  <h4 className="font-display font-bold text-xs text-slate-800 mt-0.5 leading-snug">
                    Scan with Phone Camera
                  </h4>
                  <p className="font-sans text-[10px] text-slate-500 mt-1 leading-normal">
                    Point your camera to instantly load this customized card on mobile!
                  </p>
                  
                  {qrCodeDataUrl && (
                    <a
                      href={qrCodeDataUrl}
                      download={`birthday-card-qr-${customization.friendName.replace(/\s+/g, '-').toLowerCase()}.png`}
                      className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider mt-1.5 px-2 py-0.5 rounded-lg bg-white border border-slate-100 hover:border-pink-200 text-slate-600 hover:${themeStyle.text} transition-all shadow-sm cursor-pointer`}
                    >
                      <span>Download QR</span>
                    </a>
                  )}
                </div>
              </div>

              {/* PDF Keepsake Download Block */}
              <div className="mb-5">
                <button
                  type="button"
                  id="modal-pdf-download"
                  onClick={() => {
                    exportCardToPDF();
                    setIsShareModalOpen(false);
                  }}
                  className={`w-full py-2.5 rounded-2xl shadow-md text-xs font-bold font-display flex items-center justify-center gap-2 cursor-pointer text-white transition-all active:scale-[0.98] ${themeStyle.button}`}
                >
                  <Printer className="w-4 h-4 text-white" /> Save Printable Keepsake PDF
                </button>
              </div>

              {/* Instant Social icons row shortcuts */}
              <div className="flex flex-col gap-2">
                <span className="font-sans text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Share via social media
                </span>
                
                <div className="grid grid-cols-4 gap-2">
                  {/* WhatsApp */}
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + getShareUrl())}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl border border-slate-100 hover:border-emerald-200 bg-emerald-50/20 text-emerald-600 hover:bg-emerald-50 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span className="font-sans text-[9px] font-semibold">WhatsApp</span>
                  </a>

                  {/* Twitter */}
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(getShareUrl())}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl border border-slate-100 hover:border-sky-200 bg-sky-50/20 text-sky-600 hover:bg-sky-50 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Twitter className="w-5 h-5" />
                    <span className="font-sans text-[9px] font-semibold">Twitter/X</span>
                  </a>

                  {/* Facebook */}
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getShareUrl())}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl border border-slate-100 hover:border-blue-200 bg-blue-50/20 text-blue-600 hover:bg-blue-50 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Facebook className="w-5 h-5" />
                    <span className="font-sans text-[9px] font-semibold">Facebook</span>
                  </a>

                  {/* Email */}
                  <a
                    href={`mailto:?subject=${encodeURIComponent('Special Birthday Wishes!')}&body=${encodeURIComponent(shareText + '\n\n' + getShareUrl())}`}
                    className="p-2.5 rounded-xl border border-slate-100 hover:border-rose-200 bg-rose-50/20 text-rose-600 hover:bg-rose-50 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Mail className="w-5 h-5" />
                    <span className="font-sans text-[9px] font-semibold">Email</span>
                  </a>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Full-Screen Interactive Lightbox Zoom Viewer */}
      <PhotoLightbox
        photoUrl={viewingPhotoUrl}
        onClose={() => setViewingPhotoUrl(null)}
        caption={viewingPhotoCaption}
      />

    </div>
  );
}
