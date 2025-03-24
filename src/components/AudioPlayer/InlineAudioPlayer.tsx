"use client";
import { useState } from "react";
import { HiMiniSpeakerWave, HiMiniSpeakerXMark } from "react-icons/hi2";

export const InlineAudioPlayer = ({
  src,
  mimeType,
}: {
  src: string | undefined;
  mimeType: string;
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    const audioElement = document.getElementById(
      "inline-audio"
    ) as HTMLAudioElement;
    if (audioElement) {
      if (isPlaying) {
        audioElement.pause();
      } else {
        audioElement.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <span className="inline">
      <button
        onClick={togglePlay}
        className="p-1"
        aria-label={isPlaying ? "Pause audio" : "Play audio"}
        aria-pressed={isPlaying}
        aria-controls="inline-audio"
      >
        {isPlaying ? (
          <HiMiniSpeakerWave aria-hidden="true" className="h-4 w-4" />
        ) : (
          <HiMiniSpeakerXMark aria-hidden="true" className="h-4 w-4" />
        )}
      </button>
      <audio id="inline-audio" className="opacity-0" aria-hidden="true">
        <source src={src} type={mimeType} />
        Your browser does not support the audio element.
      </audio>
    </span>
  );
};
