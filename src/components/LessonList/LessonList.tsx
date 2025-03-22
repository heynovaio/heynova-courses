"use client";
import React, { useState, useRef, useEffect } from "react";
import { useLesson } from "@/providers/LessonProvider";
import { PrismicLink } from "@prismicio/react";
import { FaCheck, FaChevronUp, FaChevronDown } from "react-icons/fa";
import { useActiveAnchor } from "@/hooks/useActiveAnchor";
import Link from "next/link";
import { FilledContentRelationshipField } from "@prismicio/client";
import { Loading } from "../Loading/Loading";

export interface LessonListProps {
  context: {
    anchorIds: { id: string; label: string; lessonUid: string }[];
    lang: string;
  };
}

export const LessonList = ({ context }: LessonListProps) => {
  const { anchorIds } = context;
  const { activeLesson, lessons, isLoading } = useLesson();
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set());
  const activeAnchor = useActiveAnchor(anchorIds);
  const listRef = useRef<HTMLUListElement>(null); // Ref for the ul element
  const scrollIntervalRef = useRef<NodeJS.Timeout | null>(null); // Ref for the scroll interval
  const [isListFocused, setIsListFocused] = useState(false); // Track if list container is focused

  const toggleDropdown = (id: string) => {
    setOpenDropdowns((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const startScrolling = (direction: "up" | "down") => {
    if (scrollIntervalRef.current) return; // Avoid multiple intervals

    scrollIntervalRef.current = setInterval(() => {
      if (listRef.current) {
        listRef.current.scrollBy({
          top: direction === "up" ? -10 : 10, // Scroll by 10px per interval
          behavior: "smooth",
        });
      }
    }, 50); // Adjust the interval speed as needed
  };

  const stopScrolling = () => {
    if (scrollIntervalRef.current) {
      clearInterval(scrollIntervalRef.current);
      scrollIntervalRef.current = null;
    }
  };

  const handleClickScroll = (direction: "up" | "down") => {
    if (listRef.current) {
      listRef.current.scrollBy({
        top: direction === "up" ? -100 : 100, // Scroll by 100px on click
        behavior: "smooth",
      });
    }
  };

  // Handle keyboard events for the list container
  const handleListKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "Enter") {
      // Enable tabbing through list items
      setIsListFocused(true);
      const firstLink = listRef.current?.querySelector("a");
      if (firstLink) {
        (firstLink as HTMLElement).focus();
      }
    } else if (e.key === "Escape") {
      // Return focus to the list container
      setIsListFocused(false);
      listRef.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      // Navigate through list items with arrow keys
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
  };

  // Handle keyboard events for individual links
  const handleLinkKeyDown = (e: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Prevent default behavior (e.g., form submission)
      e.currentTarget.click(); // Programmatically click the link
    }
  };

  // Disable tabbing on list items unless the list is focused
  useEffect(() => {
    const links = listRef.current?.querySelectorAll("a");
    links?.forEach((link) => {
      link.tabIndex = isListFocused ? 0 : -1;
    });
  }, [isListFocused]);

  return (
    <div className="sticky top-10">
      <nav>
        {/* Buttons */}
        <div className="flex gap-4 flex-wrap lg:flex-nowrap justify-start pb-8">
          <Link
            href={`/modules?module=${(activeLesson?.data.module as FilledContentRelationshipField).uid}`}
            className="btn p-0 py-3 btn-secondary grow"
          >
            Back to Modules
          </Link>
          <Link href="#" className="btn p-0 py-3 btn-outline-secondary grow">
            Need Help?
          </Link>
        </div>

        {/* Scroll Buttons and Lesson List */}
        <div className="relative flex flex-col items-stretch">
          {/* Scroll Up Button */}
          <button
            onMouseEnter={() => startScrolling("up")}
            onMouseLeave={stopScrolling}
            onClick={() => handleClickScroll("up")}
            className="flex items-center justify-center p-2 btn bg-white rounded-2xl shadow-md hover:bg-white transition-all duration-300 ease-in-out opacity-0 hover:opacity-100 focus:opacity-100 z-10"
            aria-label="Scroll up"
            tabIndex={0} // Make the button tabbable
          >
            <FaChevronUp className="text-black" />
          </button>

          {/* Lesson List */}
          <ul
            ref={listRef}
            tabIndex={0} // Make the list container tabbable
            onKeyDown={handleListKeyDown}
            className="flex flex-col list-none m-0 px-0 rounded-2xl bg-white shadow-primary-shadow overflow-y-auto max-h-[70vh] relative scrollbar-hide focus"
          >
            {isLoading ? (
            <Loading />
          ) : (
            lessons.map((item, index) => {
                const activeIndex = lessons.findIndex(
                  (lesson) => lesson.uid === activeLesson?.uid,
                );
                const isActive = activeIndex === index;
              const isCompleted = item.completed;
                // Filter anchors for the current lesson
                const lessonAnchors = anchorIds.filter(
                  (anchor) => anchor.lessonUid === item.uid,
                );
                const hasAnchors = lessonAnchors.length > 0;

                return (
                  <li
                    key={item.id}
                    className={`p-0 list-none flex flex-col justify-start border-none transition-all duration-300 ease-in-out`}
                  >
                    <PrismicLink
                      document={item}
                      className={`cursor-pointer flex gap-4 items-center justify-between focus:focus-background h-full ${
                        isActive
                          ? "bg-light-blue shadow-active-inset"
                          : "bg-white hover:bg-light-blue"
                      }`}
                      tabIndex={-1} // Disable tabbing by default
                    onKeyDown={handleLinkKeyDown} // Handle Enter key for navigation
                  >
                      <div className="flex gap-4 items-center">
                        {/* Number/Check Circle */}
                        {isCompleted ? (
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-4 transition-all duration-300 ease-in-out">
                            <FaCheck className="text-black" />
                          </div>
                        ) : (
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black flex items-center justify-center ml-4 transition-all duration-300 ease-in-out">
                            <span className="text-white font-semibold">
                              {index + 1}
                            </span>
                          </div>
                        )}

                      {/* Text */}
                      <p
                        className={`flex py-2 p-3 overflow-hidden transition-all duration-300 ease-in-out ${
                          isActive
                            ? "text-black font-semibold"
                            : "text-gray-600"
                        }`}
                      >
                        {item.data.meta_title ||
                          item.uid ||
                          `Lesson ${index + 1}`}
                      </p>
                    </div>

                      {/* Dropdown */}
                      {hasAnchors && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleDropdown(item.id);
                          }}
                          className="h-full focus:focus-background focus:rounded-l-none flex items-center justify-center px-2 py-4 transition-transform duration-300 ease-in-out"
                        >
                          <FaChevronUp
                            className={`${
                              isActive ? "text-black" : "text-gray-600"
                            } transform ${
                              openDropdowns.has(item.id)
                             
                              ? "rotate-0"
                             
                              : "rotate-180"
                            } transition-transform duration-300 ease-in-out`}
                          />
                        </button>
                      )}
                    </PrismicLink>

                    {/* Dropdown Content */}
                    {hasAnchors && (
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          openDropdowns.has(item.id) ? "max-h-96" : "max-h-0"
                        }`}
                      >
                        <ul className="list-none m-0 p-0 flex flex-col">
                          {lessonAnchors.slice(1).map((anchor) => (
                            <li key={anchor.id} className="p-0 m-0 flex">
                              <a
                                href={`#${anchor.id}`}
                                className={`text-gray-600 w-full hover:text-black p-3 pl-24 overflow-hidden transition-all duration-300 ease-in-out focus:focus-background ${
                                  activeAnchor === anchor.id
                                    ? "text-black bg-light-blue shadow-active-deep-inset"
                                    : ""
                                }`}
                              tabIndex={-1} // Disable tabbing by default
                              onKeyDown={handleLinkKeyDown} // Handle Enter key for navigation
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
              })
          )}
          </ul>

          {/* Scroll Down Button */}
          <button
            onMouseEnter={() => startScrolling("down")}
            onMouseLeave={stopScrolling}
            onClick={() => handleClickScroll("down")}
            className="flex items-center justify-center p-2 btn shadow-md hover:bg-white z-10 transition-all duration-300 ease-in-out opacity-0 hover:opacity-100 focus:opacity-100 bg-white"
            aria-label="Scroll down"
            tabIndex={0}
          >
            <FaChevronDown className="text-black" />
          </button>
        </div>
      </nav>
    </div>
  );
};
