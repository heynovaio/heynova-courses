"use client";
import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import throttle from "@/utils/throttle";
import { useLesson } from "@/providers/LessonProvider";
import { PrismicLink } from "@prismicio/react";
import { FaCheck, FaChevronUp, FaChevronDown } from "react-icons/fa";
import { useActiveAnchor } from "@/hooks/useActiveAnchor";
import Link from "next/link";
import { FilledContentRelationshipField } from "@prismicio/client";
// Import your overlay
import { Loading } from "../Loading/Loading";

export interface LessonListProps {
  context: {
    anchorIds: { id: string; label: string; lessonUid: string }[];
    lang: string;
  };
}

export const LessonList = ({ context }: LessonListProps) => {
  const { anchorIds } = context;
  const { activeLesson, lessons = [], isLoading } = useLesson();

  // Count how many lessons completed
  const completedLessons = lessons.filter((lesson) => lesson.completed).length;

  // Refs
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Active anchor logic
  const activeAnchor = useActiveAnchor(anchorIds);

  // Build anchor map
  const lessonAnchorsMap = useMemo(() => {
    const map = new Map<
      string,
      { id: string; label: string; lessonUid: string }[]
    >();
    anchorIds.forEach((anchor) => {
      if (!map.has(anchor.lessonUid)) {
        map.set(anchor.lessonUid, []);
      }
      map.get(anchor.lessonUid)!.push(anchor);
    });
    return map;
  }, [anchorIds]);

  // State
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set());
  const [isListFocused, setIsListFocused] = useState(false);
  const [containerHeight, setContainerHeight] = useState("auto");
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);

  // Toggle anchor dropdown
  const toggleDropdown = useCallback((id: string) => {
    setOpenDropdowns((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  // Update scroll button states
  const updateScrollButtons = useCallback(() => {
    if (scrollContainerRef.current) {
      const { scrollHeight, clientHeight, scrollTop } = scrollContainerRef.current;
      const isOverflowing = scrollHeight > clientHeight;

      setShowScrollUp(isOverflowing && scrollTop > 0);
      setShowScrollDown(isOverflowing && scrollTop + clientHeight < scrollHeight);
    }
  }, []);

  // Dynamically set container max height
  const updateContainerHeight = useCallback(() => {
    if (scrollContainerRef.current) {
      const viewportHeight = window.innerHeight;
      const containerTop = scrollContainerRef.current.getBoundingClientRect().top;
      const availableHeight = Math.max(viewportHeight - containerTop - 20, 0);
      setContainerHeight(`${availableHeight}px`);
    }
  }, []);

  // Scroll up/down
  const handleClickScroll = useCallback((direction: "up" | "down") => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        top: direction === "up" ? -100 : 100,
        behavior: "smooth",
      });
    }
  }, []);

  // Keydown for <a> links
  const handleLinkKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLAnchorElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        e.currentTarget.click();
      }
    },
    []
  );

  // Keydown for <ul>
  const handleListKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLUListElement>) => {
      if (e.key === "Enter") {
        setIsListFocused(true);
        const firstLink = listRef.current?.querySelector("a");
        if (firstLink) {
          (firstLink as HTMLElement).focus();
        }
      } else if (e.key === "Escape") {
        setIsListFocused(false);
        listRef.current?.focus();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const currentFocus = document.activeElement as HTMLElement;
        const links = Array.from(listRef.current?.querySelectorAll("a") || []);
        const currentIndex = links.indexOf(currentFocus as HTMLAnchorElement);

        if (e.key === "ArrowDown" && currentIndex < links.length - 1) {
          links[currentIndex + 1].focus();
        } else if (e.key === "ArrowUp" && currentIndex > 0) {
          links[currentIndex - 1].focus();
        }
      }
    },
    []
  );

  // Manage link tabIndex based on focus
  useEffect(() => {
    const links = listRef.current?.querySelectorAll("a");
    links?.forEach((link) => {
      link.tabIndex = isListFocused ? 0 : -1;
    });
  }, [isListFocused]);

  // Scroll / container watchers
  useEffect(() => {
    updateScrollButtons();
    updateContainerHeight();

    const handleScroll = throttle(() => {
      updateScrollButtons();
    }, 100);

    const scrollEl = scrollContainerRef.current;
    if (scrollEl) {
      scrollEl.addEventListener("scroll", handleScroll);
    }
    return () => {
      if (scrollEl) {
        scrollEl.removeEventListener("scroll", handleScroll);
      }
    };
  }, [openDropdowns, lessons, updateScrollButtons, updateContainerHeight]);

  // Resize observer
  useEffect(() => {
    const handleResize = () => {
      updateContainerHeight();
      updateScrollButtons();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    if (scrollContainerRef.current) {
      resizeObserver.observe(scrollContainerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, [updateContainerHeight, updateScrollButtons]);

  return (
    <div className="sticky top-10">
      <nav>
        <div className="flex gap-4 flex-wrap lg:flex-nowrap justify-start pb-8">
          <Link
            href={`/modules?module=${
              (activeLesson?.data.module as FilledContentRelationshipField)?.uid
            }`}
            className="btn p-0 py-3 btn-secondary grow"
          >
            Back to Modules
          </Link>
          <Link href="#" className="btn p-0 py-3 btn-outline-secondary grow">
            Need Help?
          </Link>
        </div>

        {/*
          Make sure we have "relative" so we can place overlay absolutely
          inside this container if needed.
        */}
        <div
          ref={scrollContainerRef}
          className="
            relative flex flex-col items-stretch 
            rounded-2xl bg-white shadow-primary-shadow 
            overflow-y-auto scrollbar-hide
          "
          style={{ maxHeight: containerHeight }}
        >
          {showScrollUp && (
            <button
              onClick={() => handleClickScroll("up")}
              className="
                sticky top-10 w-full flex items-center justify-center p-2 btn 
                bg-light-blue shadow-md hover:bg-blue transition-all duration-300 
                ease-in-out opacity-100 focus:opacity-100 z-10 rounded-none
              "
              aria-label="Scroll up"
              tabIndex={0}
            >
              <FaChevronUp className="text-black" />
            </button>
          )}

          {/* Polite role/status for screen readers */}
          <div
            aria-live="polite"
            role="status"
            className="
              sticky top-0 px-5 py-2 
              bg-light-blue rounded-t-2xl 
              shadow-sm font-bold
            "
          >
            Lessons Complete: {completedLessons} / {lessons.length}
          </div>

          {/* 
            ALWAYS RENDER the list, so it doesn't vanish. 
            If isLoading is true, we will overlay a spinner on top. 
          */}
          <ul
            ref={listRef}
            tabIndex={0}
            onKeyDown={handleListKeyDown}
            className="flex flex-col list-none m-0 px-0"
          >
            {lessons.map((item, index) => {
              const isActive = item.uid === activeLesson?.uid;
              const isCompleted = item.completed;
              const lessonAnchors = lessonAnchorsMap.get(item.uid) || [];
              const hasAnchors = lessonAnchors.length > 0;

              return (
                <li
                  key={item.id}
                  className="
                    p-0 list-none flex flex-col justify-start 
                    border-none transition-all duration-300 ease-in-out
                  "
                >
                  <PrismicLink
                    document={item}
                    className={`
                      cursor-pointer flex gap-4 items-center 
                      justify-between focus:focus-background h-full 
                      ${
                        isActive
                          ? "bg-[#e9e3ee] shadow-active-inset"
                          : "bg-white hover:bg-light-blue"
                      }
                    `}
                    tabIndex={-1}
                    onKeyDown={handleLinkKeyDown}
                  >
                    <div className="flex gap-4 items-center">
                      {isCompleted ? (
                        <div
                          className="
                            flex-shrink-0 w-8 h-8 rounded-full bg-primary 
                            flex items-center justify-center ml-4 
                            transition-all duration-300 ease-in-out
                          "
                        >
                          <FaCheck className="text-black" />
                        </div>
                      ) : (
                        <div
                          className="
                            flex-shrink-0 w-8 h-8 rounded-full bg-black 
                            flex items-center justify-center ml-4 
                            transition-all duration-300 ease-in-out
                          "
                        >
                          <span className="text-white font-semibold">
                            {index + 1}
                          </span>
                        </div>
                      )}

                      <p
                        className={`
                          flex py-2 p-3 overflow-hidden 
                          transition-all duration-300 ease-in-out
                          ${
                            isActive
                              ? "text-black font-semibold"
                              : "text-gray-600"
                          }
                        `}
                      >
                        {item.data.meta_title || item.uid || `Lesson ${index + 1}`}
                      </p>
                    </div>

                    {hasAnchors && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleDropdown(item.id);
                        }}
                        className="
                          h-full focus:focus-background focus:rounded-l-none 
                          flex items-center justify-center px-2 py-4 
                          transition-transform duration-300 ease-in-out
                        "
                        aria-expanded={openDropdowns.has(item.id)}
                      >
                        <FaChevronUp
                          className={`
                            ${
                              isActive ? "text-black" : "text-gray-600"
                            } transform ${
                              openDropdowns.has(item.id)
                                ? "rotate-0"
                                : "rotate-180"
                            } transition-transform duration-300 ease-in-out
                          `}
                        />
                      </button>
                    )}
                  </PrismicLink>

                  {hasAnchors && (
                    <div
                      id={item.id}
                      className={`
                        overflow-hidden transition-all 
                        duration-300 ease-in-out
                        ${openDropdowns.has(item.id) ? "" : "max-h-0"}
                      `}
                    >
                      <ul className="list-none m-0 p-0 flex flex-col">
                        {lessonAnchors.slice(1).map((anchor) => (
                          <li key={anchor.id} className="p-0 m-0 flex">
                            <a
                              href={`#${anchor.id}`}
                              className={`
                                text-gray-600 w-full hover:text-black p-3 pl-24 
                                overflow-hidden transition-all duration-300 
                                ease-in-out focus:focus-background
                                ${
                                  anchor.id === activeAnchor
                                    ? "text-black bg-light-blue shadow-active-deep-inset"
                                    : ""
                                }
                              `}
                              tabIndex={-1}
                              onKeyDown={handleLinkKeyDown}
                            >
                              {anchor.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {showScrollDown && (
            <button
              onClick={() => handleClickScroll("down")}
              className="
                sticky bottom-0 w-full flex items-center justify-center p-2 btn 
                shadow-md hover:bg-blue z-10 transition-all 
                duration-300 ease-in-out opacity-100 focus:opacity-100 
                bg-light-blue rounded-none
              "
              aria-label="Scroll down"
              tabIndex={0}
            >
              <FaChevronDown className="text-black" />
            </button>
          )}

          {isLoading && (
            <Loading
              text="Loading Lessons..."
              overlay
            />
          )}
          
        </div>
      </nav>
    </div>
  );
};
