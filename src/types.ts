export interface Song {
  id: string;
  title: string;
  artist: string;
  src: string; // URL, or object URL, or empty for synthetics
  artwork: string;
  duration: string; // "3:14", etc.
  genre: string;
  isSynth: boolean;
  synthKey?: string; // key to identify synth track type
  isUserAdded?: boolean;
}

export interface CardCustomization {
  friendName: string;
  cardMessage: string;
  themeColor: 'pink' | 'purple' | 'gold' | 'mint' | 'sky';
  senderName: string;
  customPhoto?: string;
  frameStyle?: 'balloons' | 'stars' | 'hearts' | 'elegant' | 'none';
}

export interface ConfettiItem {
  id: string;
  x: number;
  y: number;
  color: string;
  size: number;
  shape: 'circle' | 'square' | 'triangle' | 'heart' | 'sparkle' | 'firework';
  velocityX: number;
  velocityY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  isFirework?: boolean;
  trail?: { x: number; y: number }[];
  fadeSpeed?: number;
}

export interface Balloon {
  id: string;
  x: number; // percentage width 0-100
  y: number; // px from bottom or absolute height
  color: string;
  size: number;
  speed: number;
  label: string;
  popped: boolean;
  drift: number;
}
