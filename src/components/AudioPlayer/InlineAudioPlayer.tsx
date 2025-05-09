"use client";
import { useState, useRef, useEffect } from "react";
import { HiMiniSpeakerWave, HiMiniSpeakerXMark } from "react-icons/hi2";
import { useLabels } from "../../providers/LabelProvider";

export const InlineAudioPlayer = ({
  src,
  mimeType,
  text,
}: {
  src: string | undefined;
  mimeType: string;
  text?: string | undefined;
}) => {
  const { unsupported_audio } = useLabels();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false); // Track paused state
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (!audioRef.current) return;

    // Pause all other audio elements
    document.querySelectorAll("audio").forEach((audio) => {
      if (audio !== audioRef.current) {
        audio.pause();
        audio.dispatchEvent(new Event("pause"));
      }
    });

    if (isPlaying) {
      audioRef.current.pause();
      setIsPaused(true); // Mark as paused
    } else {
      audioRef.current.play();
      setIsPaused(false); // Not paused when playing
    }
    setIsPlaying(!isPlaying);
  };

  // Handle when audio ends or is paused externally
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      setIsPlaying(false);
      setIsPaused(false); // Reset on end
    };

    const handlePause = () => {
      if (isPlaying) {
        setIsPaused(true); // Only mark as paused if playing
      }
      setIsPlaying(false);
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
    };
  }, [isPlaying]);

  // Reset on src change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setIsPaused(false);
    }
  }, [src]);

  if (!src) return null;

  return (
    <span className="inline-flex flex-wrap">
      <button
        onClick={togglePlay}
        className="flex flex-wrap text-wrap px-1 gap-2 items-baseline rounded hover:bg-focus transition-colors"
        aria-label={isPlaying ? "Pause pronunciation" : "Play pronunciation"}
      >
        {isPaused ? (
          <HiMiniSpeakerXMark className="h-4 w-4" />
        ) : (
          <HiMiniSpeakerWave className="h-4 w-4" />
        )}
        <span>
          <strong>
            <em>{text}</em>
          </strong>
        </span>
      </button>
      <audio ref={audioRef} className="hidden">
        <source src={src} type={mimeType} />
        {unsupported_audio ||
          "Your browser does not support this audio format."}
      </audio>
    </span>
  );
};
