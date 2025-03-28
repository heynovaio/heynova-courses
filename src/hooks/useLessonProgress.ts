"use client";

import { useEffect, useState, useCallback } from "react";

export function useLessonProgress() {
  // Store the lesson link in state, default to "/modules" so SSR matches
  const [lessonLink, setLessonLink] = useState("/modules");

  // After mount, update from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("currentLesson");
    if (!stored) return;

    try {
      const { moduleUid, lessonUid } = JSON.parse(stored) as {
        moduleUid?: string;
        lessonUid?: string;
      };
      if (moduleUid && lessonUid) {
        setLessonLink(`/modules/${moduleUid}/${lessonUid}`);
      }
    } catch {
      // If invalid JSON or something else goes wrong, keep the default link
    }
  }, []);

  // You can still provide a function to update storage
  const saveLessonUids = useCallback(
    (moduleUid: string, lessonUid: string | null) => {
      if (!lessonUid) {
        localStorage.removeItem("currentLesson");
        setLessonLink("/modules"); // reset fallback
      } else {
        const data = { moduleUid, lessonUid };
        localStorage.setItem("currentLesson", JSON.stringify(data));
        setLessonLink(`/modules/${moduleUid}/${lessonUid}`);
      }
    },
    [],
  );

  const removeLesson = useCallback(() => {
    localStorage.removeItem("currentLesson");
    setLessonLink("/modules");
  }, []);

  return {
    lessonLink,
    saveLessonUids,
    removeLesson,
  };
}
