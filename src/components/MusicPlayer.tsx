import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music, Plus, 
  Trash2, Upload, AlertCircle, Shuffle, Repeat, CheckCircle, HelpCircle
} from 'lucide-react';
import { Song } from '../types';
import { getAudioEngine } from '../utils/audioSynth';
import MusicVisualizer from './MusicVisualizer';
import coverImage from '../assets/images/birthday_card_cover_1783018554631.jpg';
import lofiImage from '../assets/images/birthday_album_lofi_1783018568867.jpg';

interface MusicPlayerProps {
  themeColor: 'pink' | 'purple' | 'gold' | 'mint' | 'sky';
}

const DEFAULT_SONGS: Song[] = [
  {
    id: 'trad',
    title: 'Happy Birthday to You',
    artist: 'Vintage Musicbox',
    src: '',
    artwork: coverImage,
    duration: '0:52',
    genre: 'Traditional',
    isSynth: true,
    synthKey: 'traditional'
  },
  {
    id: 'lofi',
    title: 'Cozy Birthday Beats',
    artist: 'Lofi Chills',
    src: '',
    artwork: lofiImage,
    duration: '1:18',
    genre: 'Lofi Hip Hop',
    isSynth: true,
    synthKey: 'lofi'
  },
  {
    id: 'jazz',
    title: 'Midnight Jazz Celebration',
    artist: 'Cozy Lounge Trio',
    src: '',
    artwork: lofiImage,
    duration: '1:06',
    genre: 'Soft Jazz',
    isSynth: true,
    synthKey: 'jazz'
  },
  {
    id: 'spanish',
    title: 'Las Mañanitas (Guitar)',
    artist: 'Traditional Mariachi Synth',
    src: '',
    artwork: coverImage,
    duration: '0:51',
    genre: 'Spanish/Latin',
    isSynth: true,
    synthKey: 'spanish'
  },
  {
    id: 'hindi',
    title: 'Baar Baar Din Yeh Aaye',
    artist: 'Bollywood Synth Pop',
    src: '',
    artwork: lofiImage,
    duration: '1:24',
    genre: 'Indian Pop',
    isSynth: true,
    synthKey: 'hindi'
  }
];

export default function MusicPlayer({ themeColor }: MusicPlayerProps) {
  const [playlist, setPlaylist] = useState<Song[]>(DEFAULT_SONGS);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(1);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isAutoplay, setIsAutoplay] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const engine = getAudioEngine();

  const currentSong = playlist[currentSongIndex];

  // Setup Engine callbacks
  useEffect(() => {
    engine.onTimeUpdate = (curr, dur) => {
      setCurrentTime(curr);
      setDuration(dur || 1);
    };

    engine.onEnded = () => {
      if (isAutoplay) {
        handleNext();
      } else {
        setIsPlaying(false);
      }
    };

    engine.onStateChange = (playing) => {
      setIsPlaying(playing);
    };

    // Synchronize volume
    engine.setVolume(volume);
    engine.setMute(isMuted);

    return () => {
      // Don't stop music on component updates but ensure hooks clean up
    };
  }, [currentSongIndex, isAutoplay, playlist]);

  // Handle autoplay when card is opened
  useEffect(() => {
    const handleAutoplayTrigger = () => {
      if (!isPlaying) {
        engine.playSong(currentSong);
      }
    };
    window.addEventListener('birthday-card-opened', handleAutoplayTrigger);
    return () => {
      window.removeEventListener('birthday-card-opened', handleAutoplayTrigger);
    };
  }, [currentSong, isPlaying]);

  const handlePlayPause = () => {
    if (isPlaying) {
      engine.pause();
    } else {
      if (engine.getPlaybackState() === false && currentTime > 0 && currentSong.isSynth) {
        engine.resume();
      } else {
        engine.playSong(currentSong);
      }
    }
  };

  const handleNext = () => {
    let nextIndex = currentSongIndex + 1;
    if (nextIndex >= playlist.length) {
      nextIndex = 0;
    }
    setCurrentSongIndex(nextIndex);
    setCurrentTime(0);
    engine.playSong(playlist[nextIndex]);
  };

  const handlePrev = () => {
    let prevIndex = currentSongIndex - 1;
    if (prevIndex < 0) {
      prevIndex = playlist.length - 1;
    }
    setCurrentSongIndex(prevIndex);
    setCurrentTime(0);
    engine.playSong(playlist[prevIndex]);
  };

  const handleSelectSong = (index: number) => {
    setCurrentSongIndex(index);
    setCurrentTime(0);
    engine.playSong(playlist[index]);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    engine.setVolume(val);
    if (isMuted && val > 0) {
      setIsMuted(false);
      engine.setMute(false);
    }
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    engine.setMute(nextMute);
  };

  // MP3 Upload handlers
  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const parsedSongs: Song[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('audio/')) {
        alert("Please upload a valid audio file (MP3, WAV, etc.)!");
        continue;
      }

      const songURL = URL.createObjectURL(file);
      // Clean up filename for title
      const title = file.name.replace(/\.[^/.]+$/, "");
      
      parsedSongs.push({
        id: 'user-' + Date.now() + '-' + i,
        title: title,
        artist: 'My Custom Track',
        src: songURL,
        artwork: lofiImage,
        duration: '--:--',
        genre: 'User MP3',
        isSynth: false,
        isUserAdded: true
      });
    }

    if (parsedSongs.length > 0) {
      setPlaylist(prev => [...prev, ...parsedSongs]);
      setUploadSuccess(`Successfully added ${parsedSongs.length} track(s) to playlist!`);
      setTimeout(() => setUploadSuccess(null), 4000);
      
      // Auto play the first newly added song
      const newIndex = playlist.length;
      setCurrentSongIndex(newIndex);
      setCurrentTime(0);
      engine.playSong(parsedSongs[0]);
    }
  };

  const handleRemoveSong = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    
    const removedIndex = playlist.findIndex(s => s.id === id);
    if (removedIndex === -1) return;

    // Create next list
    const nextPlaylist = playlist.filter(s => s.id !== id);
    setPlaylist(nextPlaylist);

    if (currentSongIndex === removedIndex) {
      // Stopped playing song, play previous or first
      engine.stop();
      setCurrentSongIndex(0);
      setCurrentTime(0);
      setIsPlaying(false);
    } else if (currentSongIndex > removedIndex) {
      setCurrentSongIndex(prev => prev - 1);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Drag and Drop files
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  // Format second timer
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-full rounded-[32px] glass-card border border-white/60 p-6 md:p-8 shadow-xl flex flex-col gap-5 relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
      
      {/* Upper Module: Current Song Info + Artwork */}
      <div className="flex gap-4 items-center">
        {/* Animated Spinnable Album Artwork */}
        <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-2xl overflow-hidden shadow-md border border-white/40 flex-shrink-0">
          <img
            src={currentSong.artwork}
            alt={currentSong.title}
            className={`w-full h-full object-cover transition-transform duration-1000 ${
              isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''
            }`}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/10 rounded-2xl flex items-center justify-center">
            {/* Tiny center vinyl spindle dot */}
            <div className="w-2.5 h-2.5 rounded-full bg-white border border-slate-700/50" />
          </div>
        </div>

        {/* Text descriptions */}
        <div className="flex-1 min-w-0">
          <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold font-display uppercase tracking-wider bg-slate-100 text-slate-500 border border-slate-200`}>
            {currentSong.genre}
          </span>
          <h2 className="font-display font-extrabold text-lg md:text-xl text-slate-800 leading-tight truncate mt-1">
            {currentSong.title}
          </h2>
          <p className="font-sans font-medium text-xs text-slate-500 truncate">
            {currentSong.artist}
          </p>
        </div>
      </div>

      {/* Embedded Real-time Audio Visualizer */}
      <div className="w-full bg-white/45 p-3 rounded-2xl border border-white shadow-sm">
        <MusicVisualizer 
          analyser={engine.getAnalyser()} 
          isPlaying={isPlaying} 
          themeColor={themeColor} 
        />
      </div>

      {/* Song Timeline Progress Bar */}
      <div className="w-full flex flex-col gap-1 px-1">
        <div className="relative w-full h-1.5 bg-slate-200/50 rounded-full cursor-pointer overflow-hidden shadow-inner">
          <div 
            className={`h-full rounded-full transition-all duration-100 bg-gradient-to-r from-pink-500 to-rose-500`}
            style={{ width: `${(currentTime / duration) * 100}%` }}
          />
        </div>
        
        {/* Timeline values */}
        <div className="flex justify-between items-center font-mono text-[9px] text-slate-400 font-semibold">
          <span>{formatTime(currentTime)}</span>
          <span>{currentSong.isSynth ? formatTime(duration) : currentSong.duration}</span>
        </div>
      </div>

      {/* Main Playback & Media controls panel */}
      <div className="w-full flex flex-col gap-3">
        {/* Core Media Buttons */}
        <div className="w-full flex items-center justify-center gap-5">
          {/* Skip Previous */}
          <button
            id="audio-prev"
            onClick={handlePrev}
            className="p-2.5 rounded-full hover:bg-slate-100/50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title="Previous Song"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          {/* Master Play/Pause Toggle */}
          <button
            id="audio-play-pause"
            onClick={handlePlayPause}
            className={`p-4 rounded-full shadow-md text-white transition-all transform active:scale-95 hover:scale-105 cursor-pointer bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-pink-200`}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5" />
            )}
          </button>

          {/* Skip Next */}
          <button
            id="audio-next"
            onClick={handleNext}
            className="p-2.5 rounded-full hover:bg-slate-100/50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title="Next Song"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>

        {/* Volume & Extra Settings Row */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 mt-1">
          {/* Volume assembly */}
          <div className="flex items-center gap-2 flex-1 max-w-[140px]">
            <button
              id="audio-mute"
              onClick={toggleMute}
              className="p-1.5 hover:bg-slate-100/50 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-500" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>

            <input
              id="audio-volume-slider"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-full accent-pink-500 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              title="Volume"
            />
          </div>

          {/* Autoplay toggle */}
          <div className="flex items-center gap-1.5">
            <span className="font-sans text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Autoplay next
            </span>
            <button
              id="audio-autoplay-toggle"
              onClick={() => setIsAutoplay(!isAutoplay)}
              className={`relative w-8 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                isAutoplay ? 'bg-pink-500' : 'bg-slate-200'
              }`}
            >
              <div 
                className={`w-3.5 h-3.5 bg-white rounded-full shadow-sm transition-transform ${
                  isAutoplay ? 'translate-x-3.5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Lower Module: Playlist queue list manager */}
      <div className="w-full flex flex-col gap-2.5 border-t border-slate-100 pt-4">
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center gap-1.5">
            <Music className="w-4 h-4 text-slate-500" />
            <h3 className="font-display font-bold text-sm text-slate-700 tracking-tight">
              Song Playlist Queue
            </h3>
          </div>
          
          <span className="font-mono text-[9px] font-bold text-slate-400">
            {playlist.length} TRACKS
          </span>
        </div>

        {/* Drag and Drop MP3 Dropzone */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className={`border-2 border-dashed rounded-2xl p-3 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
            dragActive 
              ? 'border-pink-500 bg-pink-50/40 text-pink-700' 
              : 'border-slate-200 hover:border-slate-300 text-slate-400 hover:text-slate-600 bg-slate-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files)}
          />
          <Upload className="w-4 h-4" />
          <span className="font-sans text-[10px] font-bold uppercase tracking-wider">
            Add Custom Birthday MP3
          </span>
          <span className="font-sans text-[9px] text-slate-400 leading-none">
            Click or drag & drop audio files here
          </span>
        </div>

        {/* Upload success notification badge */}
        {uploadSuccess && (
          <div className="flex items-center gap-1.5 p-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 animate-fadeIn text-[10px] font-medium leading-none">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>{uploadSuccess}</span>
          </div>
        )}

        {/* Scrollable track list */}
        <div className="max-h-[170px] overflow-y-auto pr-1 flex flex-col gap-1.5">
          {playlist.map((song, idx) => {
            const isActive = currentSongIndex === idx;
            return (
              <div
                key={song.id}
                onClick={() => handleSelectSong(idx)}
                className={`w-full p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500/10 to-rose-500/10 border-pink-200/50 shadow-sm'
                    : 'bg-white/40 border-slate-100 hover:border-slate-200 hover:bg-white/60'
                }`}
              >
                {/* Track label index / mini visualizer */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                    {isActive && isPlaying ? (
                      <div className="flex items-end gap-0.5 h-3 w-3">
                        <div className="w-0.5 bg-pink-500 rounded-full animate-[breathe_0.8s_ease-in-out_infinite_alternate]" style={{height: '100%'}} />
                        <div className="w-0.5 bg-pink-500 rounded-full animate-[breathe_1.2s_ease-in-out_infinite_alternate]" style={{height: '60%'}} />
                        <div className="w-0.5 bg-pink-500 rounded-full animate-[breathe_1s_ease-in-out_infinite_alternate]" style={{height: '80%'}} />
                      </div>
                    ) : (
                      <span className="font-mono text-[10px] font-bold text-slate-400">
                        {idx + 1}
                      </span>
                    )}
                  </div>

                  {/* Track names */}
                  <div className="min-w-0">
                    <p className={`font-display font-bold text-xs truncate ${
                      isActive ? 'text-pink-700' : 'text-slate-700'
                    }`}>
                      {song.title}
                    </p>
                    <p className="font-sans text-[10px] text-slate-400 truncate">
                      {song.artist}
                    </p>
                  </div>
                </div>

                {/* Duration / Trash item */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="font-mono text-[9px] text-slate-400 font-semibold">
                    {song.duration}
                  </span>
                  
                  {/* Custom songs can be deleted */}
                  {song.isUserAdded && (
                    <button
                      id={`remove-song-${song.id}`}
                      onClick={(e) => handleRemoveSong(e, song.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove custom song"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
