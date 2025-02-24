"use client";
import React from "react";
import { useLesson } from "@/providers/LessonProvider";

const LessonList = () => {
  const { activeLesson, lessons } = useLesson();
  console.log("lessons", activeLesson);
  return (
    <div>
      <h2>Lesson List</h2>
      <ul>
        {lessons.map((lesson) => (
          <li key={lesson.id}>{lesson.uid}</li>
        ))}
      </ul>
    </div>
  );
};

export default LessonList;
