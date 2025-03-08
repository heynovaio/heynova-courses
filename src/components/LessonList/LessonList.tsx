"use client";
import React, { useState } from "react";
import { useLesson } from "@/providers/LessonProvider";
import { PrismicLink } from "@prismicio/react";
import { FaCheck, FaChevronUp } from "react-icons/fa";

export interface LessonListProps {
  context: {
    anchorIds: { id: string; label: string; lessonUid: string }[];
    lang: string;
  };
}

export const LessonList = ({ context }: LessonListProps) => {
  const { anchorIds } = context;
  const { activeLesson, lessons } = useLesson();
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set());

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

  return (
    <div className="sticky top-0 rounded-2xl bg-white shadow-primary-shadow toc-header overflow-y-auto">
      <nav className="toc">
        <ul className="flex flex-col list-none m-0 p-0">
          {lessons.map((item, index) => {
            const activeIndex = lessons.findIndex(
              (lesson) => lesson.uid === activeLesson?.uid
            );
            const isActive = activeIndex === index;

            // Filter anchors for the current lesson
            const lessonAnchors = anchorIds.filter(
              (anchor) => anchor.lessonUid === item.uid
            );
            const hasAnchors = lessonAnchors.length > 0;

            return (
              <li
                key={item.id}
                className={`p-0 list-none flex flex-col justify-start border-none relative transition-all duration-300 ease-in-out`}
              >
                <PrismicLink
                  document={item}
                  className={`cursor-pointer flex gap-4 items-center ${
                    isActive
                      ? "bg-light-blue shadow-toc-inset"
                      : "bg-white hover:bg-light-blue"
                  }`}
                >
                  {/* Number/Check Circle */}
                  {index < activeIndex ? (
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
                    {item.uid}
                  </p>

                  {/* Render dropdown button only if anchors exist for this lesson */}
                  {hasAnchors && (
                    <button
                      onClick={(e) => {
                        e.preventDefault(); // Prevent link navigation
                        e.stopPropagation();
                        toggleDropdown(item.id);
                      }}
                      className="h-full flex-grow focus:toc-focus-dropdown flex items-center justify-center px-2"
                    >
                      {openDropdowns.has(item.id) ? (
                        <FaChevronUp
                          className={`${
                            isActive
                              ? "text-black"
                              : "text-gray-600"
                          }`}
                        />
                      ) : (
                        <FaChevronUp className="text-black rotate-180" />
                      )}
                    </button>
                  )}
                </PrismicLink>

                {/* Render dropdown content if the dropdown is open for this lesson */}
                {hasAnchors && openDropdowns.has(item.id) && (
                  <div className="pl-12 pr-4 py-2">
                    <ul className="list-none m-0 p-0">
                      {lessonAnchors.map((anchor) => (
                        <li key={anchor.id} className="py-1">
                          <a
                            href={`#${anchor.id}`}
                            className="text-gray-600 hover:text-black"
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
      </nav>
    </div>
  );
};