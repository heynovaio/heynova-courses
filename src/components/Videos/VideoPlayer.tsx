"use client";

import clsx from "clsx";

import { useLabels } from "../../providers/LabelProvider";

import { useRef, useState, useEffect } from "react";
import ReactPlayer from "react-player";
import Draggable from "react-draggable";

const XIcon = (
  <svg
    className="w-2.5 h-2.5 text-white"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);

const DragIcon = (
  <svg
    className="w-4 h-4 text-white opacity-70"
    fill="currentColor"
    viewBox="0 0 20 20"
  >
    <path d="M7 4a1 1 0 110-2 1 1 0 010 2zm0 6a1 1 0 110-2 1 1 0 010 2zm0 6a1 1 0 110-2 1 1 0 010 2zm6-12a1 1 0 110-2 1 1 0 010 2zm0 6a1 1 0 110-2 1 1 0 010 2zm0 6a1 1 0 110-2 1 1 0 010 2z" />
  </svg>
);

const PlayerInPlayerIcon = (
  <svg
    className="w-6 h-6 text-white"
    fill="currentColor"
    version="1.1"
    viewBox="0 0 1200 1200"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="m1056 1068h-312c-46.781 0-84-37.219-84-84v-240c0-46.781 37.219-84 84-84h312c46.781 0 84 37.219 84 84v240c0 46.781-37.219 84-84 84zm-588 0h-324c-46.781 0-84-37.219-84-84v-768c0-46.781 37.219-84 84-84h912c46.781 0 84 37.219 84 84v216c0 20.391-15.609 36-36 36s-36-15.609-36-36v-216c0-7.2188-4.7812-12-12-12h-912c-7.2188 0-12 4.7812-12 12v768c0 7.2188 4.7812 12 12 12h324c20.391 0 36 15.609 36 36s-15.609 36-36 36zm72-492h-168c-20.391 0-36-15.609-36-36s15.609-36 36-36h81.609l-142.82-142.78c-14.391-14.391-14.391-37.219 0-50.391 14.391-14.391 37.219-14.391 50.391 0l142.82 142.78v-81.609c0-20.391 15.609-36 36-36s36 15.609 36 36v168c0 20.391-15.609 36-36 36z"
      stroke="currentColor"
      strokeWidth="10"
    />
  </svg>
);

interface VideoPlayerProps {
  embedUrl: string;
  provider: string;
  videoId: string | number;
}

export function VideoPlayer({ embedUrl, provider, videoId }: VideoPlayerProps) {
  const globalLabel = useLabels();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const mainPlayerRef = useRef<ReactPlayer | null>(null);
  const miniPlayerRef = useRef<ReactPlayer | null>(null);
  const divRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<HTMLElement>(null!);
  const [playedSeconds, setPlayedSeconds] = useState(0);
  const [canSave, setCanSave] = useState(false);
  const [hasSeekedMain, setHasSeekedMain] = useState(false);
  const [hasSeekedMini, setHasSeekedMini] = useState(false);
  const [showWhileScrolling, setShowWhileScrolling] = useState(false);
  const [showWhileTabbing, setShowWhileTabbing] = useState(false);
  const [showForMobileTap, setShowForMobileTap] = useState(false);
  const [openMiniPlayer, setOpenMiniPlayer] = useState(false);

  const STORAGE_KEY = `video-position-${videoId}`;
  const isVimeo = provider.toLowerCase() === "vimeo";

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Load saved time on mount
  useEffect(() => {
    const saved = parseFloat(localStorage.getItem(STORAGE_KEY) || "0");
    if (!isNaN(saved)) {
      setPlayedSeconds(saved);
    }
    setHasSeekedMain(false);
    setHasSeekedMini(false);
    setCanSave(false);
  }, [videoId]);

  // When player is ready, enable saving
  const handleMainReady = () => {
    setCanSave(true);
  };

  // Seek ONLY once, after user hits Play
  // For main player:
  const handleMainPlay = () => {
    const saved = parseFloat(localStorage.getItem(STORAGE_KEY) || "0");
    if (mainPlayerRef.current && saved > 0 && !hasSeekedMain) {
      mainPlayerRef.current.seekTo(saved, "seconds");
      setHasSeekedMain(true);
    }
    setIsPlaying(true);

    // pause mini if open
    if (openMiniPlayer && miniPlayerRef.current) {
      const mini = miniPlayerRef.current.getInternalPlayer();
      if (provider.toLowerCase() === "youtube" && mini?.pauseVideo) {
        mini.pauseVideo();
      } else if (provider.toLowerCase() === "vimeo" && mini?.pause) {
        mini.pause();
      }
      setOpenMiniPlayer(false);
    }
  };

  const timeoutRef = useRef(5000);

  useEffect(() => {
    // Keep this ref up-to-date
    timeoutRef.current = isMobile ? (isPlaying ? 5000 : 10000) : 5000;
    console.log("Updated timeout:", timeoutRef.current);
  }, [isMobile, isPlaying]);

  useEffect(() => {
    let scrollTimeout: number | undefined;

    const handleScroll = () => {
      setShowWhileScrolling(true);

      if (scrollTimeout) clearTimeout(scrollTimeout);

      scrollTimeout = window.setTimeout(() => {
        setShowWhileScrolling(false);
      }, timeoutRef.current);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, []);

  useEffect(() => {
    let tabTimeout: number | undefined;

    const handleTab = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        setShowWhileTabbing(true);

        if (tabTimeout) clearTimeout(tabTimeout);

        tabTimeout = window.setTimeout(() => {
          setShowWhileTabbing(false);
        }, timeoutRef.current);
      }
    };

    window.addEventListener("keydown", handleTab);

    return () => {
      window.removeEventListener("keydown", handleTab);
      if (tabTimeout) clearTimeout(tabTimeout);
    };
  }, []);

  useEffect(() => {
    if (!isMobile) return;

    let tapTimeout: number | undefined;

    const handleTap = () => {
      setShowForMobileTap(true);

      if (tapTimeout) clearTimeout(tapTimeout);

      tapTimeout = window.setTimeout(() => {
        setShowForMobileTap(false);
      }, timeoutRef.current);
    };

    window.addEventListener("click", handleTap);

    return () => {
      window.removeEventListener("click", handleTap);
      if (tapTimeout) clearTimeout(tapTimeout);
    };
  }, [isMobile]);

  // Save time while playing
  const handleProgress = (state: {
    played: number;
    playedSeconds: number;
    loaded: number;
    loadedSeconds: number;
  }) => {
    if (canSave && state.playedSeconds > 0) {
      localStorage.setItem(STORAGE_KEY, state.playedSeconds.toString());
    }
  };

  // Open mini player
  const openMini = () => {
    setHasSeekedMain(false);
    if (mainPlayerRef.current) {
      const player = mainPlayerRef.current.getInternalPlayer();
      if (provider.toLowerCase() === "youtube" && player?.pauseVideo) {
        player.pauseVideo();
      } else if (provider.toLowerCase() === "vimeo" && player?.pause) {
        player.pause();
      }
    }
    setOpenMiniPlayer(true);
  };

  const handleMiniReady = () => {
    const saved = parseFloat(localStorage.getItem(STORAGE_KEY) || "0");

    if (isVimeo && miniPlayerRef.current && saved > 0 && !hasSeekedMini) {
      // Give Vimeo time to initialize
      setTimeout(() => {
        miniPlayerRef.current?.seekTo(saved, "seconds");
        setHasSeekedMini(true);
      }, 200);
    }
  };

  const handleMiniPlay = () => {
    const saved = parseFloat(localStorage.getItem(STORAGE_KEY) || "0");
    if (!isVimeo && miniPlayerRef.current && saved > 0 && !hasSeekedMini) {
      miniPlayerRef.current.seekTo(saved, "seconds");
      setHasSeekedMini(true);
    }
    setIsPlaying(true);
  };

  const moveMiniPlayer = (dx: number, dy: number) => {
    if (dragRef.current) {
      const el = dragRef.current as HTMLElement;
      const style = window.getComputedStyle(el);
      const left = parseInt(style.left || "0", 10) + dx;
      const top = parseInt(style.top || "0", 10) + dy;
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
    }
  };

  return (
    <div className="mb-10 mt-10">
      <div
        className={`
        group relative bg-black overflow-hidden
        ${isVimeo ? "aspect-[16/12] md:aspect-[16/10.5]" : ""}
      `}
      >
        {openMiniPlayer ? (
          <div
            onClick={() => {
              setOpenMiniPlayer(false);
              setHasSeekedMini(false);
              setIsPlaying(false);
            }}
            className="flex items-center justify-center w-full h-full text-white text-lg px-4 py-8  hover:cursor-pointer aspect-[16/9] text-center"
          >
            {globalLabel.mini_player_opened_label ||
              "Playing video in mini player — click to watch here instead."}{" "}
          </div>
        ) : (
          <ReactPlayer
            ref={mainPlayerRef}
            url={embedUrl}
            controls
            width="100%"
            height="100%"
            onReady={handleMainReady}
            onProgress={handleProgress}
            onPlay={handleMainPlay}
            onPause={() => setIsPlaying(false)}
            playsinline={true}
            style={{
              ...(isVimeo && {
                position: "absolute",
                top: 0,
                left: 0,
                transform: isMobile ? "translateY(-10%)" : "translateY(-5%)",
              }),
            }}
          />
        )}

        {
          <button
            onClick={openMini}
            className={clsx(
              "absolute top-4 left-4 btn btn-primary shadow transition-opacity duration-300",
              openMiniPlayer
                ? "opacity-0"
                : showWhileScrolling || showForMobileTap || showWhileTabbing
                  ? "opacity-100"
                  : "opacity-0 md:group-hover:opacity-100"
            )}
          >
            <span className="inline-flex items-center gap-3">
              {" "}
              {globalLabel.open_mini_player_label || "Open Mini Player"}
              {PlayerInPlayerIcon}
            </span>{" "}
          </button>
        }
      </div>

      {/*MINI player */}
      {openMiniPlayer && (
        <Draggable nodeRef={dragRef} handle=".drag-handle">
          <div
            ref={(el) => {
              divRef.current = el;
              if (el) dragRef.current = el;
            }}
            className={`fixed ${
              isMobile
                ? "top-5 left-[5%] -translate-x-1/2"
                : "bottom-10 right-10"
            } w-[350px] ${isVimeo ? "aspect-[16/12]" : "aspect-video"}
              z-[999] bg-black rounded shadow-xl`}
          >
            <div className="absolute top-0 left-0 right-0 flex justify-between items-center p-2 z-20 bg-black">
              <span
                className={clsx(
                  "drag-handle text-white cursor-move",
                  "focus:outline focus:outline-offset-[-1px] focus:outline-2 focus:outline-focus",
                  "focus:ring-2 focus:ring-focus",
                  "focus:shadow-focus",
                  "p-1"
                )}
                tabIndex={0}
                role="button"
                aria-label="Drag mini player"
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") {
                    moveMiniPlayer(-10, 0); // move left
                  } else if (e.key === "ArrowRight") {
                    moveMiniPlayer(10, 0); // move right
                  } else if (e.key === "ArrowUp") {
                    moveMiniPlayer(0, -10); // move up
                  } else if (e.key === "ArrowDown") {
                    moveMiniPlayer(0, 10); // move down
                  }
                }}
              >
                {DragIcon}
              </span>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (miniPlayerRef.current) {
                    const player = miniPlayerRef.current.getInternalPlayer();
                    if (
                      provider.toLowerCase() === "youtube" &&
                      player?.pauseVideo
                    ) {
                      player.pauseVideo();
                    } else if (
                      provider.toLowerCase() === "vimeo" &&
                      player?.pause
                    ) {
                      player.pause();
                    }
                  }
                  setHasSeekedMini(false);
                  setOpenMiniPlayer(false);
                }}
                className="bg-secondary text-white px-1 py-1 text-xs rounded-full"
              >
                {XIcon}
              </button>
            </div>

            <div
              className={`fixed w-[350px] ${
                isVimeo ? "aspect-[16/12]" : "aspect-video"
              } pointer-events-none `}
            >
              <ReactPlayer
                ref={miniPlayerRef}
                url={embedUrl}
                controls
                width="100%"
                height="100%"
                onReady={handleMiniReady}
                onPlay={handleMiniPlay}
                onProgress={handleProgress}
                onPause={() => setIsPlaying(false)}
                playsinline={true}
                style={{
                  pointerEvents: "auto",
                  objectFit: "cover",
                  top: 0,
                  left: 0,
                  ...(isVimeo && { transform: "translateY(-5%)" }),
                }}
              />
            </div>
          </div>
        </Draggable>
      )}
    </div>
  );
}
