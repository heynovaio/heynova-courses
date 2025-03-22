"use client";

import { useCallback } from "react";

export function useLessonProgress() {

  const saveLessonUids = useCallback(
    (moduleUid: string, lessonUid: string | null) => {
      const data = { moduleUid, lessonUid };
      if(!lessonUid) {
        sessionStorage.removeItem("currentLesson");
        return;
      } else {
        sessionStorage.setItem("currentLesson", JSON.stringify(data));
      }   
    },
    []
  );

  const getLessonLink = useCallback((): string => {
    const stored = sessionStorage.getItem("currentLesson");
    if (!stored) {
      return "/modules";
    }
    try {
      const { moduleUid, lessonUid } = JSON.parse(stored) as {
        moduleUid?: string;
        lessonUid?: string;
      };
      if (!moduleUid || !lessonUid) {
        return "/modules";
      }
      return `/modules/${moduleUid}/${lessonUid}`;
    } catch {
      return "/modules";
    }
  }, []);


  const removeLesson = useCallback(() => {
    sessionStorage.removeItem("currentLesson");
  }, []);

  return {
    saveLessonUids,
    getLessonLink,
    removeLesson,
  };
}
