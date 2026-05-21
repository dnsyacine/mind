import React, { useRef, useState, useEffect } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize2, 
  Settings, RotateCcw, SkipForward 
} from 'lucide-react';

interface CustomPlayerProps {
  src: string;
  poster?: string;
  onEnded?: () => void;
}

export const CustomPlayer: React.FC<CustomPlayerProps> = ({ src, poster, onEnded }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  // Auto-hide controls after inactivity
  useEffect(() => {
    let timeoutId: number;
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        if (isPlaying) {
          setShowControls(false);
        }
      }, 3000);
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
      }
      clearTimeout(timeoutId);
    };
  }, [isPlaying]);

  // Sync fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(err => console.warn("Video play interrupted:", err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const newTime = parseFloat(e.target.value);
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const newVolume = parseFloat(e.target.value);
    videoRef.current.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    videoRef.current.muted = nextMute;
    setIsMuted(nextMute);
    if (!nextMute && volume === 0) {
      videoRef.current.volume = 0.5;
      setVolume(0.5);
    }
  };

  const changeSpeed = (rate: number) => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = rate;
    setPlaybackRate(rate);
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (isFullscreen) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  };

  const skip = (seconds: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.min(
      Math.max(0, videoRef.current.currentTime + seconds),
      duration
    );
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '0:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-dark-border group select-none shadow-2xl"
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={onEnded}
        onClick={togglePlay}
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Overlay Play Indicator */}
      {!isPlaying && (
        <div 
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer transition-opacity duration-300"
        >
          <div className="w-16 h-16 flex items-center justify-center rounded-full bg-brand hover:bg-brand-hover text-white transition-all transform hover:scale-110 shadow-lg shadow-brand/20">
            <Play size={28} className="ml-1 fill-white" />
          </div>
        </div>
      )}

      {/* Control Bar */}
      <div 
        className={`absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col gap-3 transition-all duration-300 ${
          showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {/* Scrubbing Bar */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/70 font-medium font-mono select-none">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleScrub}
            className="w-full accent-brand h-1.5 rounded-lg appearance-none cursor-pointer bg-white/20 transition-all hover:h-2"
          />
          <span className="text-xs text-white/70 font-medium font-mono select-none">
            {formatTime(duration)}
          </span>
        </div>

        {/* Buttons Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={togglePlay}
              className="text-white hover:text-brand transition-colors focus:outline-none"
            >
              {isPlaying ? <Pause size={22} className="fill-white hover:fill-brand" /> : <Play size={22} className="fill-white hover:fill-brand" />}
            </button>

            <button 
              onClick={() => skip(-10)} 
              className="text-white/80 hover:text-white transition-colors focus:outline-none"
              title="Rewind 10s"
            >
              <RotateCcw size={18} />
            </button>

            <button 
              onClick={() => skip(10)} 
              className="text-white/80 hover:text-white transition-colors focus:outline-none"
              title="Fast Forward 10s"
            >
              <SkipForward size={18} />
            </button>

            {/* Volume Control */}
            <div className="flex items-center gap-2 group/volume">
              <button 
                onClick={toggleMute}
                className="text-white/80 hover:text-white transition-colors focus:outline-none"
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-0 overflow-hidden group-hover/volume:w-16 accent-brand h-1 rounded-lg appearance-none bg-white/20 transition-all duration-200"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Speed Rate Control */}
            <button 
              onClick={() => setShowSpeedMenu(!showSpeedMenu)}
              className="text-xs font-semibold px-2 py-1 rounded bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-all flex items-center gap-1 focus:outline-none border border-white/5"
            >
              <Settings size={13} />
              {playbackRate}x
            </button>

            {showSpeedMenu && (
              <div className="absolute bottom-10 right-8 bg-dark-card border border-dark-border rounded-lg shadow-xl p-1 flex flex-col min-w-[70px] z-50">
                {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => changeSpeed(rate)}
                    className={`text-xs text-left px-2 py-1.5 rounded hover:bg-brand/20 hover:text-brand transition-colors ${
                      playbackRate === rate ? 'text-brand font-bold bg-brand/10' : 'text-white/80'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}

            <button 
              onClick={toggleFullscreen}
              className="text-white/80 hover:text-white transition-colors focus:outline-none"
            >
              <Maximize2 size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
