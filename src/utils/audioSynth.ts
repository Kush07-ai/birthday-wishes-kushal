// Real-time Web Audio API Synthesizer and Audio Manager for the Birthday Card
import { Song } from '../types';

// Note pitch to frequency converter
const NOTE_FREQS: Record<string, number> = {
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'Bb4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'Bb5': 932.33, 'B5': 987.77,
  'C6': 1046.50, 'REST': 0
};

interface SynthNote {
  pitch: string;
  duration: number; // in beats
  isChord?: string[]; // secondary pitches for chords
}

// Melody definitions
const TRADITIONAL_MELODY: SynthNote[] = [
  { pitch: 'C4', duration: 0.5 }, { pitch: 'C4', duration: 0.5 },
  { pitch: 'D4', duration: 1 },
  { pitch: 'C4', duration: 1 },
  { pitch: 'F4', duration: 1 },
  { pitch: 'E4', duration: 2 },
  
  { pitch: 'C4', duration: 0.5 }, { pitch: 'C4', duration: 0.5 },
  { pitch: 'D4', duration: 1 },
  { pitch: 'C4', duration: 1 },
  { pitch: 'G4', duration: 1 },
  { pitch: 'F4', duration: 2 },
  
  { pitch: 'C4', duration: 0.5 }, { pitch: 'C4', duration: 0.5 },
  { pitch: 'C5', duration: 1 },
  { pitch: 'A4', duration: 1 },
  { pitch: 'F4', duration: 1 },
  { pitch: 'E4', duration: 1 },
  { pitch: 'D4', duration: 2 },
  
  { pitch: 'Bb4', duration: 0.5 }, { pitch: 'Bb4', duration: 0.5 },
  { pitch: 'A4', duration: 1 },
  { pitch: 'F4', duration: 1 },
  { pitch: 'G4', duration: 1 },
  { pitch: 'F4', duration: 2 },
  { pitch: 'REST', duration: 1 }
];

const LAS_MANANITAS_MELODY: SynthNote[] = [
  { pitch: 'D4', duration: 1, isChord: ['F#3', 'A3'] },
  { pitch: 'G4', duration: 1, isChord: ['G3', 'B3'] },
  { pitch: 'G4', duration: 1 },
  { pitch: 'F#4', duration: 0.5 },
  { pitch: 'G4', duration: 0.5 },
  { pitch: 'A4', duration: 1, isChord: ['A3', 'C4'] },
  { pitch: 'F#4', duration: 1 },
  { pitch: 'G4', duration: 1, isChord: ['G3', 'B3'] },
  { pitch: 'A4', duration: 1 },
  { pitch: 'B4', duration: 2, isChord: ['G3', 'D4'] },
  { pitch: 'A4', duration: 1 },
  { pitch: 'B4', duration: 1, isChord: ['G3', 'D4'] },
  { pitch: 'C5', duration: 1, isChord: ['A3', 'E4'] },
  { pitch: 'B4', duration: 1 },
  { pitch: 'A4', duration: 1 },
  { pitch: 'G4', duration: 2, isChord: ['G3', 'B3'] },
  { pitch: 'F#4', duration: 1 },
  { pitch: 'A4', duration: 3, isChord: ['D3', 'F#3'] },
  { pitch: 'REST', duration: 1 }
];

const HINDI_MELODY: SynthNote[] = [
  { pitch: 'G4', duration: 0.5, isChord: ['C4', 'E4'] }, { pitch: 'G4', duration: 0.5 },
  { pitch: 'C5', duration: 0.75 }, { pitch: 'B4', duration: 0.25 },
  { pitch: 'C5', duration: 0.75 }, { pitch: 'B4', duration: 0.25 },
  { pitch: 'A4', duration: 0.5 }, { pitch: 'G4', duration: 0.5 },
  { pitch: 'F4', duration: 0.5, isChord: ['D4', 'F4'] }, { pitch: 'G4', duration: 0.5 },
  { pitch: 'A4', duration: 1 },
  
  { pitch: 'A4', duration: 0.5, isChord: ['D4', 'F#4'] }, { pitch: 'A4', duration: 0.5 },
  { pitch: 'D5', duration: 0.75 }, { pitch: 'C#5', duration: 0.25 },
  { pitch: 'D5', duration: 0.75 }, { pitch: 'C#5', duration: 0.25 },
  { pitch: 'B4', duration: 0.5 }, { pitch: 'A4', duration: 0.5 },
  { pitch: 'G4', duration: 0.5, isChord: ['C4', 'E4'] }, { pitch: 'A4', duration: 0.5 },
  { pitch: 'B4', duration: 1 },
  
  { pitch: 'C5', duration: 0.5, isChord: ['C4', 'G4'] }, { pitch: 'C5', duration: 0.5 },
  { pitch: 'C5', duration: 0.5 }, { pitch: 'D5', duration: 0.5 },
  { pitch: 'B4', duration: 0.5, isChord: ['G3', 'D4'] }, { pitch: 'A4', duration: 0.5 },
  { pitch: 'G4', duration: 1 },
  
  { pitch: 'G4', duration: 0.5 }, { pitch: 'A4', duration: 0.5 },
  { pitch: 'B4', duration: 0.5 }, { pitch: 'C5', duration: 0.5 },
  
  { pitch: 'C5', duration: 0.5, isChord: ['C4', 'E4'] }, { pitch: 'C5', duration: 0.5 },
  { pitch: 'C5', duration: 0.5 }, { pitch: 'C5', duration: 0.5 },
  { pitch: 'C5', duration: 0.5 }, { pitch: 'D5', duration: 0.5 },
  { pitch: 'B4', duration: 0.5, isChord: ['G3', 'D4'] }, { pitch: 'G4', duration: 0.5 },
  { pitch: 'A4', duration: 0.5 }, { pitch: 'G4', duration: 0.5 },
  { pitch: 'C5', duration: 2, isChord: ['C4', 'E4', 'G4'] },
  { pitch: 'REST', duration: 1 }
];

const JAZZ_MELODY: SynthNote[] = [
  // C major 7th feel and smooth timing
  { pitch: 'E4', duration: 0.75, isChord: ['C3', 'G3', 'B3'] }, { pitch: 'E4', duration: 0.25 },
  { pitch: 'G4', duration: 1, isChord: ['C3', 'E3', 'A3'] },
  { pitch: 'E4', duration: 1 },
  { pitch: 'A4', duration: 1, isChord: ['D3', 'F3', 'C4'] },
  { pitch: 'G4', duration: 2 },
  
  { pitch: 'E4', duration: 0.75, isChord: ['E3', 'G3', 'B3', 'D4'] }, { pitch: 'E4', duration: 0.25 },
  { pitch: 'G4', duration: 1, isChord: ['A2', 'G3', 'C4'] },
  { pitch: 'E4', duration: 1 },
  { pitch: 'B4', duration: 1, isChord: ['D3', 'F#3', 'A3', 'C4'] },
  { pitch: 'A4', duration: 2 },
  
  { pitch: 'A4', duration: 0.75, isChord: ['F3', 'A3', 'C4', 'E4'] }, { pitch: 'A4', duration: 0.25 },
  { pitch: 'C5', duration: 1, isChord: ['E3', 'G#3', 'D4'] },
  { pitch: 'A4', duration: 1 },
  { pitch: 'G4', duration: 1, isChord: ['A3', 'C4', 'E4'] },
  { pitch: 'E4', duration: 1 },
  { pitch: 'D4', duration: 2, isChord: ['D3', 'F3', 'A3'] },
  
  { pitch: 'G4', duration: 0.75, isChord: ['G3', 'B3', 'D4', 'F4'] }, { pitch: 'G4', duration: 0.25 },
  { pitch: 'E4', duration: 1, isChord: ['C3', 'E3', 'G3', 'B3'] },
  { pitch: 'D4', duration: 1 },
  { pitch: 'C4', duration: 3, isChord: ['C3', 'E3', 'G3', 'A3'] },
  { pitch: 'REST', duration: 1 }
];

const LOFI_MELODY: SynthNote[] = [
  // Very slow and spaced out lofi melody
  { pitch: 'C4', duration: 1, isChord: ['F2', 'A3', 'C4', 'E4'] },
  { pitch: 'E4', duration: 1 },
  { pitch: 'G4', duration: 1 },
  { pitch: 'F4', duration: 1, isChord: ['G2', 'B3', 'D4', 'F4'] },
  { pitch: 'E4', duration: 2 },
  { pitch: 'REST', duration: 2 },
  
  { pitch: 'C4', duration: 1, isChord: ['E2', 'G3', 'B3', 'D4'] },
  { pitch: 'E4', duration: 1 },
  { pitch: 'A4', duration: 1 },
  { pitch: 'G4', duration: 1, isChord: ['A2', 'C4', 'E4', 'G4'] },
  { pitch: 'F4', duration: 2 },
  { pitch: 'REST', duration: 2 },
  
  { pitch: 'A4', duration: 1, isChord: ['F2', 'A3', 'C4', 'E4'] },
  { pitch: 'C5', duration: 1 },
  { pitch: 'B4', duration: 1, isChord: ['E2', 'G3', 'B3', 'D4'] },
  { pitch: 'A4', duration: 1 },
  { pitch: 'G4', duration: 2, isChord: ['A2', 'C4', 'E4'] },
  { pitch: 'E4', duration: 2 },
  
  { pitch: 'D4', duration: 1, isChord: ['D2', 'F3', 'A3', 'C4'] },
  { pitch: 'E4', duration: 1 },
  { pitch: 'C4', duration: 4, isChord: ['C2', 'E3', 'G3', 'B3'] },
  { pitch: 'REST', duration: 2 }
];

export class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private currentSong: Song | null = null;
  private audioNode: HTMLAudioElement | null = null;
  private audioSource: MediaElementAudioSourceNode | null = null;
  
  // Synth playback state
  private activeOscillators: { osc: OscillatorNode; gain: GainNode }[] = [];
  private synthTimeoutId: any = null;
  private isPlayingSynth = false;
  private synthNoteIndex = 0;
  private synthTimeElapsed = 0; // in seconds
  private synthTotalDuration = 0;
  private tempoBPM = 110;
  private notesList: SynthNote[] = [];
  
  // Volume state
  private currentVolume = 0.8;
  private isMuted = false;
  
  // Status hooks
  public onTimeUpdate: (currentTime: number, duration: number) => void = () => {};
  public onEnded: () => void = () => {};
  public onStateChange: (isPlaying: boolean) => void = () => {};

  constructor() {
    // Lazy initialize to avoid browser policies
  }

  private initContext() {
    if (this.ctx) return;
    
    try {
      // Create audio context
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      
      // Setup master components
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.currentVolume, this.ctx.currentTime);
      
      // Connect master output
      this.analyser.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      
      // Create local HTML5 audio element
      this.audioNode = new Audio();
      this.audioNode.crossOrigin = "anonymous";
      this.audioNode.preload = "auto";
      
      // Connect HTML5 Audio to context so it visualizes
      this.audioSource = this.ctx.createMediaElementSource(this.audioNode);
      this.audioSource.connect(this.analyser);
      
      // HTML5 audio event handlers
      this.audioNode.addEventListener('timeupdate', () => {
        if (this.audioNode && !this.currentSong?.isSynth) {
          this.onTimeUpdate(this.audioNode.currentTime, this.audioNode.duration || 100);
        }
      });
      
      this.audioNode.addEventListener('ended', () => {
        this.onEnded();
        this.onStateChange(false);
      });
      
    } catch (e) {
      console.error("Failed to initialize Web Audio Context", e);
    }
  }

  public getAnalyser(): AnalyserNode | null {
    this.initContext();
    return this.analyser;
  }

  public getPlaybackState(): boolean {
    if (this.currentSong?.isSynth) {
      return this.isPlayingSynth;
    }
    return this.audioNode ? !this.audioNode.paused : false;
  }

  public setVolume(volume: number) {
    this.currentVolume = volume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : volume, this.ctx.currentTime);
    }
    if (this.audioNode) {
      // Native audio element shares volume controls
      this.audioNode.volume = this.isMuted ? 0 : volume;
    }
  }

  public setMute(mute: boolean) {
    this.isMuted = mute;
    this.setVolume(this.currentVolume);
  }

  public playSong(song: Song) {
    this.initContext();
    
    // Stop whatever is playing now
    this.stopCurrent();
    
    this.currentSong = song;
    
    // If browser suspended the context, resume it
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (song.isSynth) {
      this.playSynthTrack(song);
    } else {
      if (this.audioNode) {
        this.audioNode.src = song.src;
        this.audioNode.play()
          .then(() => {
            this.onStateChange(true);
          })
          .catch(err => {
            console.error("HTMLAudio failed to play", err);
            this.onStateChange(false);
          });
      }
    }
  }

  public pause() {
    if (this.currentSong?.isSynth) {
      this.pauseSynth();
    } else {
      if (this.audioNode) {
        this.audioNode.pause();
        this.onStateChange(false);
      }
    }
  }

  public resume() {
    this.initContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.currentSong?.isSynth) {
      this.resumeSynth();
    } else {
      if (this.audioNode && this.audioNode.src) {
        this.audioNode.play()
          .then(() => {
            this.onStateChange(true);
          })
          .catch(err => {
            console.error("HTMLAudio failed to play on resume", err);
          });
      }
    }
  }

  // --- Web Audio Synthesizer Logic ---
  
  private setupSynthTracks(key: string) {
    switch (key) {
      case 'traditional':
        this.notesList = TRADITIONAL_MELODY;
        this.tempoBPM = 120;
        break;
      case 'spanish':
        this.notesList = LAS_MANANITAS_MELODY;
        this.tempoBPM = 135;
        break;
      case 'hindi':
        this.notesList = HINDI_MELODY;
        this.tempoBPM = 128;
        break;
      case 'jazz':
        this.notesList = JAZZ_MELODY;
        this.tempoBPM = 85;
        break;
      case 'lofi':
        this.notesList = LOFI_MELODY;
        this.tempoBPM = 72;
        break;
      default:
        this.notesList = TRADITIONAL_MELODY;
        this.tempoBPM = 120;
    }
    
    // Calculate total duration in seconds
    const beatDuration = 60 / this.tempoBPM;
    this.synthTotalDuration = this.notesList.reduce((acc, note) => acc + (note.duration * beatDuration), 0);
  }

  private playSynthTrack(song: Song) {
    this.setupSynthTracks(song.synthKey || 'traditional');
    this.synthNoteIndex = 0;
    this.synthTimeElapsed = 0;
    this.isPlayingSynth = true;
    this.onStateChange(true);
    
    // Play notes scheduler loop
    this.scheduleNextNote();
  }

  private pauseSynth() {
    this.isPlayingSynth = false;
    this.stopActiveOscillators();
    if (this.synthTimeoutId) {
      clearTimeout(this.synthTimeoutId);
      this.synthTimeoutId = null;
    }
    this.onStateChange(false);
  }

  private resumeSynth() {
    if (this.isPlayingSynth) return;
    this.isPlayingSynth = true;
    this.onStateChange(true);
    this.scheduleNextNote();
  }

  private scheduleNextNote() {
    if (!this.isPlayingSynth || !this.ctx || !this.analyser) return;

    if (this.synthNoteIndex >= this.notesList.length) {
      // Loop or finish
      this.synthNoteIndex = 0;
      this.synthTimeElapsed = 0;
      this.onEnded();
      this.onStateChange(false);
      return;
    }

    const note = this.notesList[this.synthNoteIndex];
    const beatDuration = 60 / this.tempoBPM;
    const noteDurationSec = note.duration * beatDuration;

    // Play note
    this.playFrequency(note.pitch, noteDurationSec, songTypeFilter(this.currentSong?.synthKey), note.isChord);

    // Notify time updates
    this.onTimeUpdate(this.synthTimeElapsed, this.synthTotalDuration);
    this.synthTimeElapsed += noteDurationSec;

    this.synthNoteIndex++;

    this.synthTimeoutId = setTimeout(() => {
      this.scheduleNextNote();
    }, noteDurationSec * 1000);
  }

  private playFrequency(pitch: string, duration: number, filterType: 'bell' | 'guitar' | 'upbeat' | 'jazz' | 'lofi', chordPitches?: string[]) {
    if (!this.ctx || !this.analyser) return;

    const baseFreq = NOTE_FREQS[pitch] || 0;
    const now = this.ctx.currentTime;
    
    // Avoid clicking noises
    const fadeOutTime = 0.05;
    const activeDuration = Math.max(0.05, duration - fadeOutTime);

    // Play main melody note
    if (baseFreq > 0) {
      this.createOscillator(baseFreq, now, activeDuration, fadeOutTime, filterType, false);
    }

    // Play accompanying chord notes
    if (chordPitches && chordPitches.length > 0) {
      chordPitches.forEach(p => {
        const chordFreq = NOTE_FREQS[p] || 0;
        if (chordFreq > 0) {
          // Play chords quieter and softer
          this.createOscillator(chordFreq, now, activeDuration + 0.02, fadeOutTime + 0.02, filterType, true);
        }
      });
    }

    // If lofi, generate a tiny vinyl crackle pop randomly
    if (filterType === 'lofi' && Math.random() > 0.4) {
      this.playVinylCrackle(now);
    }
  }

  private createOscillator(freq: number, startTime: number, duration: number, fadeTime: number, type: string, isChord: boolean) {
    if (!this.ctx || !this.analyser) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    // Set oscillator waveshape based on style
    if (type === 'bell') {
      osc.type = 'sine';
      // High harmonic for chime sound
      const helperOsc = this.ctx.createOscillator();
      const helperGain = this.ctx.createGain();
      helperOsc.type = 'sine';
      helperOsc.frequency.setValueAtTime(freq * 2, startTime);
      
      helperGain.gain.setValueAtTime(0, startTime);
      helperGain.gain.linearRampToValueAtTime(0.05 * (isChord ? 0.3 : 1), startTime + 0.01);
      helperGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      
      helperOsc.connect(helperGain);
      helperGain.connect(this.analyser);
      helperOsc.start(startTime);
      helperOsc.stop(startTime + duration + fadeTime);
      this.activeOscillators.push({ osc: helperOsc, gain: helperGain });
    } else if (type === 'guitar') {
      osc.type = 'triangle';
    } else if (type === 'upbeat') {
      osc.type = 'square';
    } else if (type === 'jazz') {
      osc.type = 'sine';
    } else if (type === 'lofi') {
      osc.type = 'triangle';
    } else {
      osc.type = 'sine';
    }

    osc.frequency.setValueAtTime(freq, startTime);
    
    // Sound Envelope Setup (ADSR)
    gainNode.gain.setValueAtTime(0, startTime);
    
    let peakVolume = isChord ? 0.06 : 0.15;
    
    if (type === 'bell') {
      // Bell hits instantly and decays slowly
      gainNode.gain.linearRampToValueAtTime(peakVolume, startTime + 0.005);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    } else if (type === 'guitar') {
      // Plucked string envelope
      gainNode.gain.linearRampToValueAtTime(peakVolume * 1.1, startTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    } else if (type === 'upbeat') {
      // Bouncy synth brass / lead
      gainNode.gain.linearRampToValueAtTime(peakVolume * 0.8, startTime + 0.05);
      gainNode.gain.setValueAtTime(peakVolume * 0.6, startTime + duration * 0.3);
      gainNode.gain.linearRampToValueAtTime(0.001, startTime + duration);
    } else if (type === 'jazz') {
      // Warm slow swell
      gainNode.gain.linearRampToValueAtTime(peakVolume, startTime + 0.08);
      gainNode.gain.linearRampToValueAtTime(peakVolume * 0.7, startTime + duration * 0.8);
      gainNode.gain.linearRampToValueAtTime(0.001, startTime + duration + fadeTime);
    } else if (type === 'lofi') {
      // Very soft, vintage triangle envelope with a lowpass filter
      gainNode.gain.linearRampToValueAtTime(peakVolume * 0.9, startTime + 0.1);
      gainNode.gain.linearRampToValueAtTime(0.001, startTime + duration + fadeTime);
      
      // Apply custom low pass filter for warm lofi vibes
      const biquadFilter = this.ctx.createBiquadFilter();
      biquadFilter.type = "lowpass";
      biquadFilter.frequency.setValueAtTime(1000, startTime);
      osc.connect(biquadFilter);
      biquadFilter.connect(gainNode);
    }

    if (type !== 'lofi') {
      osc.connect(gainNode);
    }
    
    gainNode.connect(this.analyser);
    
    osc.start(startTime);
    osc.stop(startTime + duration + fadeTime);
    
    this.activeOscillators.push({ osc, gain: gainNode });
  }

  private playVinylCrackle(startTime: number) {
    if (!this.ctx || !this.analyser) return;

    // Create a tiny static burst
    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.02, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(800 + Math.random() * 1200, startTime);
    noiseFilter.Q.setValueAtTime(2.0, startTime);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.004, startTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.00001, startTime + 0.015);

    whiteNoise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.analyser);

    whiteNoise.start(startTime);
    whiteNoise.stop(startTime + 0.02);
  }

  private stopActiveOscillators() {
    this.activeOscillators.forEach(item => {
      try {
        item.osc.stop();
      } catch (e) {}
    });
    this.activeOscillators = [];
  }

  private stopCurrent() {
    this.stopActiveOscillators();
    if (this.synthTimeoutId) {
      clearTimeout(this.synthTimeoutId);
      this.synthTimeoutId = null;
    }
    this.isPlayingSynth = false;

    if (this.audioNode) {
      this.audioNode.pause();
      this.audioNode.src = '';
    }
    this.onStateChange(false);
  }

  public stop() {
    this.stopCurrent();
    this.currentSong = null;
  }
}

// Convert song key to sound filter type
function songTypeFilter(key?: string): 'bell' | 'guitar' | 'upbeat' | 'jazz' | 'lofi' {
  switch (key) {
    case 'traditional': return 'bell';
    case 'spanish': return 'guitar';
    case 'hindi': return 'upbeat';
    case 'jazz': return 'jazz';
    case 'lofi': return 'lofi';
    default: return 'bell';
  }
}

// Global instance of Audio Engine
let globalAudioEngine: BirthdayAudioEngine | null = null;

export function getAudioEngine(): BirthdayAudioEngine {
  if (!globalAudioEngine) {
    globalAudioEngine = new BirthdayAudioEngine();
  }
  return globalAudioEngine;
}
