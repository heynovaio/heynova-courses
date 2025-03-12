"use client";
import React from "react";
import { useLesson } from "@/providers/LessonProvider";
import { PrismicLink } from "@prismicio/react";
import { AudioButton } from "./Buttons/AudioButton";
import { PrintButton } from "./Buttons/PrintButton";

const LessonList = () => {
  const { activeLesson, lessons } = useLesson();
  return (
    <div className="print:hidden">
      <h2>Lesson List</h2>
      <ul>
        {lessons.map((lesson) => (
          <li key={lesson.id}>
            <PrismicLink document={lesson} className="cursor-pointer">
              {lesson.uid}
            </PrismicLink>
          </li>
        ))}
      </ul>
      <AudioButton />
      <PrintButton />
    </div>
  );
};

export default LessonList;
