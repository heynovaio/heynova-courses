"use client";
import React, { useState } from "react";
import { useLesson } from "@/providers/LessonProvider";
import { PrismicLink } from "@prismicio/react";
import { FaCheck, FaChevronUp } from "react-icons/fa";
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
    <div className="sticky top-10 ">
      <nav>
        {/* Buttons */}
        <div className="flex gap-4 flex-wrap lg:flex-nowrap justify-start pb-8">
          {/* TODO: Add labels to prismic. Add button linking to need help button */}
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
        <ul className="flex flex-col list-none m-0 px-0 rounded-2xl bg-white shadow-primary-shadow overflow-y-auto">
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
                        isActive ? "text-black font-semibold" : "text-gray-600"
                      }`}
                    >
                      {item.data.meta_title || item.uid || `Lesson ${index + 1}`}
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
      </nav>
    </div>
  );
};
