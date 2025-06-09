"use client";

import { useEffect, useState, useCallback } from "react";
import { PrismicDocument } from "@prismicio/client";

export function useLessonProgress() {
  const [lessonDoc, setLessonDoc] = useState<PrismicDocument | null>(null);

  const saveLessonDoc = useCallback((lesson: PrismicDocument | null) => {
    if (!lesson) {
      localStorage.removeItem("currentLesson");
      setLessonDoc(null);
    } else {
      localStorage.setItem("currentLesson", JSON.stringify(lesson));
      setLessonDoc(lesson);
    }
  }, []);

  const removeLesson = useCallback(() => {
    localStorage.removeItem("currentLesson");
    setLessonDoc(null);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("currentLesson");
    if (!stored) return;

    try {
      const lesson = JSON.parse(stored) as PrismicDocument;

      const lessonHref = lesson?.href || "";
      const expectedEnv = process.env.NEXT_PUBLIC_PRISMIC_ENVIRONMENT;

      if (expectedEnv && lessonHref && !lessonHref.includes(expectedEnv)) {
        console.warn("Environment mismatch. Removing cached lesson.");
        removeLesson();
        return;
      }

      if (lesson && lesson.uid) {
        setLessonDoc(lesson);
      }
    } catch (error) {
      console.error("Error parsing lesson from localStorage:", error);
      removeLesson();
    }
  }, [removeLesson]);

  console.log("test", localStorage.getItem("currentLesson"));

  return {
    saveLessonDoc,
    removeLesson,
    lessonDoc,
  };
}
