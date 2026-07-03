import React, { useState, useEffect } from 'react';
import { QrCode, Printer, Download, Sparkles, Star, Gift, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';

interface QRCodeKeepsakeProps {
  friendName: string;
  senderName: string;
  shareUrl: string;
  themeColor: 'pink' | 'purple' | 'gold' | 'mint' | 'sky';
}

export default function QRCodeKeepsake({ friendName, senderName, shareUrl, themeColor }: QRCodeKeepsakeProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Styling accents based on active theme
  const themeAccents = {
    pink: { text: 'text-pink-500', bg: 'bg-pink-500', hover: 'hover:bg-pink-600', ring: 'ring-pink-400', border: 'border-pink-200', gradient: 'from-pink-500 to-rose-500' },
    purple: { text: 'text-purple-500', bg: 'bg-purple-500', hover: 'hover:bg-purple-600', ring: 'ring-purple-400', border: 'border-purple-200', gradient: 'from-purple-500 to-indigo-600' },
    gold: { text: 'text-amber-500', bg: 'bg-amber-500', hover: 'hover:bg-amber-600', ring: 'ring-amber-400', border: 'border-amber-200', gradient: 'from-amber-500 to-orange-500' },
    mint: { text: 'text-emerald-500', bg: 'bg-emerald-500', hover: 'hover:bg-emerald-600', ring: 'ring-emerald-400', border: 'border-emerald-200', gradient: 'from-emerald-500 to-teal-600' },
    sky: { text: 'text-sky-500', bg: 'bg-sky-500', hover: 'hover:bg-sky-600', ring: 'ring-sky-400', border: 'border-sky-200', gradient: 'from-sky-500 to-blue-600' },
  };

  const currentTheme = themeAccents[themeColor] || themeAccents.pink;

  // Generate high-resolution, sharp QR code (512x512)
  useEffect(() => {
    setLoading(true);
    QRCode.toDataURL(shareUrl, {
      width: 512,
      margin: 1,
      color: {
        dark: '#0f172a', // Slate 900 for absolute best scannability
        light: '#ffffff'
      },
      errorCorrectionLevel: 'H' // High reliability for printing
    })
      .then(url => {
        setQrCodeUrl(url);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error generating QR code in Keepsake:', err);
        setLoading(false);
      });
  }, [shareUrl]);

  // Export full-page professional A4 PDF for printing
  const printKeepsakePDF = () => {
    if (!qrCodeUrl) return;

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Page dimensions
      const pageWidth = 210;
      const pageHeight = 297;

      // Draw elegant full-screen gradient/pastel background
      // Pastel backing colors
      const backgrounds: Record<string, { r: number; g: number; b: number }> = {
        pink: { r: 255, g: 245, b: 245 },
        purple: { r: 243, g: 240, b: 255 },
        gold: { r: 255, g: 251, b: 235 },
        mint: { r: 240, g: 253, b: 244 },
        sky: { r: 240, g: 249, b: 255 }
      };
      const bg = backgrounds[themeColor] || backgrounds.pink;
      doc.setFillColor(bg.r, bg.g, bg.b);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');

      // Draw golden/metallic ornate double borders
      doc.setDrawColor(212, 175, 55); // Premium Gold Hex: #D4AF37
      doc.setLineWidth(1.8);
      doc.rect(12, 12, pageWidth - 24, pageHeight - 24, 'S');

      doc.setDrawColor(184, 134, 11); // Dark Goldenrod
      doc.setLineWidth(0.6);
      doc.rect(14.5, 14.5, pageWidth - 29, pageHeight - 29, 'S');

      // Decorative stars in corners
      const corners = [
        { x: 14.5, y: 14.5 },
        { x: pageWidth - 14.5, y: 14.5 },
        { x: 14.5, y: pageHeight - 14.5 },
        { x: pageWidth - 14.5, y: pageHeight - 14.5 }
      ];
      corners.forEach(corner => {
        doc.setFillColor(212, 175, 55);
        // Draw a tiny diamond/star-like accent in the corners
        doc.triangle(corner.x - 3, corner.y, corner.x + 3, corner.y, corner.x, corner.y - 3, 'F');
        doc.triangle(corner.x - 3, corner.y, corner.x + 3, corner.y, corner.x, corner.y + 3, 'F');
      });

      // Top Greeting
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(100, 110, 125);
      doc.text('A SPECIAL SCAN-TO-PLAY KEEPSAKE FROM THE HEART', pageWidth / 2, 30, { align: 'center' });

      // Golden ornate divider line
      doc.setDrawColor(212, 175, 55);
      doc.setLineWidth(0.4);
      doc.line(pageWidth / 2 - 40, 35, pageWidth / 2 + 40, 35);

      // Main Birthday Headline
      doc.setFontSize(28);
      doc.setTextColor(30, 41, 59); // Slate 800
      doc.text(`HAPPY BIRTHDAY!`, pageWidth / 2, 52, { align: 'center' });

      // Friend's Name
      doc.setFontSize(32);
      // Theme matching text color for name
      const textColors: Record<string, { r: number; g: number; b: number }> = {
        pink: { r: 219, g: 39, b: 119 },
        purple: { r: 124, g: 58, b: 237 },
        gold: { r: 217, g: 119, b: 6 },
        mint: { r: 5, g: 150, b: 105 },
        sky: { r: 2, g: 132, b: 199 }
      };
      const themeRGB = textColors[themeColor] || textColors.pink;
      doc.setTextColor(themeRGB.r, themeRGB.g, themeRGB.b);
      doc.text(friendName.toUpperCase(), pageWidth / 2, 68, { align: 'center' });

      // Ornate Frame in Center around QR
      doc.setDrawColor(212, 175, 55);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(1.2);
      // A large frame to house the QR code, name, and scan captions
      const frameX = pageWidth / 2 - 50;
      const frameY = 88;
      const frameW = 100;
      const frameH = 135;
      doc.rect(frameX, frameY, frameW, frameH, 'FD');

      // Thin inner golden line
      doc.setLineWidth(0.3);
      doc.rect(frameX + 2, frameY + 2, frameW - 4, frameH - 4, 'S');

      // Draw the QR Code - beautifully centered and sharp
      const qrSize = 75;
      const qrX = pageWidth / 2 - (qrSize / 2);
      const qrY = frameY + 12;
      doc.addImage(qrCodeUrl, 'PNG', qrX, qrY, qrSize, qrSize);

      // QR Code Box Frame
      doc.setDrawColor(226, 232, 240); // Slate 200
      doc.setLineWidth(0.5);
      doc.rect(qrX - 1.5, qrY - 1.5, qrSize + 3, qrSize + 3, 'S');

      // Text below QR inside the frame
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(30, 41, 59); // Slate 800
      doc.text(friendName, pageWidth / 2, frameY + qrSize + 25, { align: 'center' });

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(11);
      doc.setTextColor(219, 39, 119); // Pink-600
      doc.text('Scan for a Birthday Surprise 🎉', pageWidth / 2, frameY + qrSize + 33, { align: 'center' });

      // Decorative vector balloons inside the PDF
      // Left balloon
      doc.setFillColor(244, 63, 94); // Rose 500
      doc.ellipse(pageWidth / 2 - 62, 135, 12, 16, 'F');
      // String
      doc.setDrawColor(156, 163, 175);
      doc.setLineWidth(0.3);
      doc.line(pageWidth / 2 - 62, 151, pageWidth / 2 - 55, 175);

      // Right balloon
      doc.setFillColor(59, 130, 246); // Blue 500
      doc.ellipse(pageWidth / 2 + 62, 145, 11, 15, 'F');
      // String
      doc.line(pageWidth / 2 + 62, 160, pageWidth / 2 + 55, 185);

      // Gold stars scattered around
      const starPoints = [
        { x: 35, y: 75 }, { x: 175, y: 80 }, { x: 30, y: 190 }, { x: 180, y: 195 },
        { x: pageWidth / 2, y: 80 }
      ];
      starPoints.forEach(pt => {
        doc.setFillColor(251, 191, 36); // Amber 400
        doc.triangle(pt.x - 2, pt.y, pt.x + 2, pt.y, pt.x, pt.y - 2, 'F');
        doc.triangle(pt.x - 2, pt.y, pt.x + 2, pt.y, pt.x, pt.y + 2, 'F');
      });

      // Bottom Message
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(100, 110, 125);
      const textLine1 = `This scannable keepsake card plays high-fidelity synthetic music tracks,`;
      const textLine2 = `shows premium dynamic particle fireworks, and opens your custom greetings instantly.`;
      doc.text(textLine1, pageWidth / 2, pageHeight - 54, { align: 'center' });
      doc.text(textLine2, pageWidth / 2, pageHeight - 49, { align: 'center' });

      // Signature
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(51, 65, 85);
      doc.text(`Designed with love by ${senderName}`, pageWidth / 2, pageHeight - 34, { align: 'center' });

      // Save document
      doc.save(`Birthday_Keepsake_QR_${friendName.replace(/\s+/g, '_')}.pdf`);
    } catch (e) {
      console.error('Error printing keepsake PDF:', e);
    }
  };

  return (
    <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[32px] p-6 shadow-xl relative overflow-hidden flex flex-col items-center">
      {/* Decorative Gold Stars and Ornaments */}
      <div className="absolute top-3 left-3 flex space-x-1 opacity-40">
        <Star className="w-3.5 h-3.5 text-amber-400 animate-pulse fill-amber-300" />
        <Star className="w-2 h-2 text-amber-400" />
      </div>
      <div className="absolute top-3 right-3 flex space-x-1 opacity-40">
        <Star className="w-2 h-2 text-amber-400" />
        <Star className="w-3.5 h-3.5 text-amber-400 animate-pulse fill-amber-300" />
      </div>

      <div className="text-center w-full pb-3 border-b border-slate-100/60 mb-4">
        <span className="font-mono text-[9px] font-extrabold text-slate-400 tracking-widest uppercase block mb-0.5">
          ✨ Premium Keepsake
        </span>
        <h3 className="font-display font-extrabold text-slate-800 text-sm md:text-base tracking-tight flex items-center justify-center gap-1.5">
          <QrCode className={`w-4 h-4 ${currentTheme.text}`} /> Birthday QR Code Card
        </h3>
      </div>

      {/* Golden Frame QR Cover Design Card */}
      <motion.div
        className="relative w-full max-w-[280px] bg-gradient-to-b from-amber-500/5 to-amber-600/5 rounded-2xl border-2 border-amber-400/40 p-4 shadow-[inset_0_0_20px_rgba(245,158,11,0.06)] flex flex-col items-center select-none"
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* Fancy corner brackets inside card frame */}
        <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-amber-400/70 rounded-tl" />
        <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-amber-400/70 rounded-tr" />
        <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-amber-400/70 rounded-bl" />
        <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-amber-400/70 rounded-br" />

        {/* Decorative Floating Balloons (Styled CSS) */}
        <div className="absolute top-1/2 -left-8 pointer-events-none select-none flex flex-col items-center animate-bounce" style={{ animationDuration: '4.5s' }}>
          <div className="w-6 h-8 bg-pink-400/50 rounded-full shadow-[0_4px_8px_rgba(244,63,94,0.15)]" />
          <div className="w-[1px] h-10 bg-slate-400/45" />
        </div>
        <div className="absolute top-1/3 -right-8 pointer-events-none select-none flex flex-col items-center animate-bounce" style={{ animationDuration: '3.5s' }}>
          <div className="w-5 h-7 bg-sky-400/50 rounded-full shadow-[0_4px_8px_rgba(56,189,248,0.15)]" />
          <div className="w-[1px] h-8 bg-slate-400/45" />
        </div>

        {/* QR Code Container */}
        <div className="w-36 h-36 bg-white rounded-xl border border-amber-100 p-2.5 flex items-center justify-center shadow-md relative z-10">
          {loading || !qrCodeUrl ? (
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <span className="font-mono text-[8px] text-amber-500 font-bold uppercase tracking-wider">Loading...</span>
            </div>
          ) : (
            <img
              src={qrCodeUrl}
              alt="Birthday QR Code Link"
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {/* Name and Caption info */}
        <div className="text-center mt-3 z-10">
          <span className="font-mono text-[8px] font-bold text-slate-400 uppercase tracking-widest block">
            Exclusive Surprises For
          </span>
          <h4 className="font-display font-extrabold text-sm md:text-base text-slate-800 leading-tight">
            {friendName}
          </h4>
          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-pink-500 text-white font-bold text-[9px] uppercase tracking-wider shadow-sm">
            Scan for a Birthday Surprise 🎉
          </span>
        </div>
      </motion.div>

      <p className="text-center text-[9px] text-slate-400 mt-3.5 leading-normal max-w-xs">
        Print and hand over this gorgeous golden keepsake card. Scanning the live QR link unlocks the full 3D interactive experience, confetti sprays, custom tracks, and virtual blowing-cake directly on any phone browser!
      </p>

      {/* Premium Download & Print Button Layout */}
      <div className="w-full grid grid-cols-2 gap-3 mt-4">
        {/* Direct Print/Save Button */}
        <button
          type="button"
          onClick={printKeepsakePDF}
          disabled={!qrCodeUrl}
          className={`col-span-2 py-2 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50 ${currentTheme.bg} ${currentTheme.hover}`}
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Download Printable A4 Keepsake</span>
        </button>
      </div>
    </div>
  );
}
