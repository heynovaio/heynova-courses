"use client";

import { useCallback } from "react";

export function useLessonProgress() {
  // True only in the browser; false in SSR builds
  const isBrowser = typeof window !== "undefined";

  const saveLessonUids = useCallback(
    (moduleUid: string, lessonUid: string | null) => {
      // Only do sessionStorage if we are in the browser
      if (!isBrowser) return;

      if (!lessonUid) {
        sessionStorage.removeItem("currentLesson");
      } else {
        const data = { moduleUid, lessonUid };
        sessionStorage.setItem("currentLesson", JSON.stringify(data));
      }
    },
    [isBrowser],
  );

  const getLessonLink = useCallback((): string => {
    // If server side, just return a fallback
    if (!isBrowser) {
      return "/modules";
    }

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
  }, [isBrowser]);

  const removeLesson = useCallback(() => {
    if (isBrowser) {
      sessionStorage.removeItem("currentLesson");
    }
  }, [isBrowser]);

  return {
    saveLessonUids,
    getLessonLink,
    removeLesson,
  };
}
