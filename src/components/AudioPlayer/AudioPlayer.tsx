"use client";
import { useRef, useState, useEffect, FC } from "react";
import { FaPlay, FaPause, FaStepBackward, FaStepForward } from "react-icons/fa";

interface AudioPlayerProps {
  audioUrl: string;
}

export const AudioPlayer: FC<AudioPlayerProps> = ({ audioUrl }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Toggle play/pause
  const togglePlayPause = () => {
    if (audioRef.current) {
      if (audioRef.current.paused) {
        audioRef.current.play();
        setIsPlaying(true);
      } else {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  // Update current time as audio plays
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  // Set duration when audio metadata is loaded
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  // Seek to a specific time in the audio
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      audioRef.current.currentTime = parseFloat(e.target.value);
      setCurrentTime(parseFloat(e.target.value));
    }
  };

  // Skip forward or backward
  const skip = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime += seconds;
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  // Format time in MM:SS format
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Reset state when audio URL changes
  useEffect(() => {
    if (audioRef.current) {
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      audioRef.current.load(); // Reload the audio element when the URL changes
    }
  }, [audioUrl]);

  // Calculate progress percentage for the played portion
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex flex-col gap-4" role="group" aria-label="Audio player">
      {/* Play Bar with Start and End Time */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-black sm:inline-block hidden">
          {formatTime(currentTime)}
        </span>
        <input
          type="range"
          className="styled-range-input flex-1 h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer focus:outline-none"
          min="0"
          max={duration}
          value={currentTime}
          onChange={handleSeek}
          aria-label="Seek audio"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={currentTime}
          style={{ "--progress": `${progress}%` } as React.CSSProperties}
        />
        <span className="text-sm text-black sm:inline-block hidden">
          {formatTime(duration)}
        </span>
      </div>

      {/* Control Buttons */}
      <div className="flex self-center justify-between max-w-72 w-full">
        <button
          onClick={() => skip(-5)}
          className="p-2 text-black"
          aria-label="Skip backward 5 seconds"
        >
          <FaStepBackward className="w-4 h-4" />
        </button>
        <button
          onClick={togglePlayPause}
          className="p-2 text-black"
          aria-label={isPlaying ? "Pause audio" : "Play audio"}
          aria-pressed={isPlaying}
        >
          {isPlaying ? (
            <FaPause className="w-4 h-4" />
          ) : (
            <FaPlay className="w-4 h-4" />
          )}
        </button>
        <button
          onClick={() => skip(5)}
          className="p-2 text-black"
          aria-label="Skip forward 5 seconds"
        >
          <FaStepForward className="w-4 h-4" />
        </button>
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        aria-hidden="true"
      />
    </div>
  );
};
