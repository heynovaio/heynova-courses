"use client";

import React, {
  createContext,
  useContext,
  ReactNode,
  useMemo,
  useState,
  useEffect,
} from "react";
import { LessonPageDocument } from "../../prismicio-types";
import { useProgress } from "@/hooks/useProgress";
import { FilledContentRelationshipField } from "@prismicio/client";

interface LessonProviderProps {
  children: ReactNode;
  lessons?: LessonPageDocument[];
  activeLesson?: LessonPageDocument;
}

interface LessonWithCompletion extends LessonPageDocument {
  completed: boolean;
}

interface LessonContextProps {
  lessons: LessonWithCompletion[];
  activeLesson: LessonWithCompletion | undefined;
  nextLesson: LessonWithCompletion | undefined;
  completeLesson: () => void;
  incompleteLesson: () => void;
  completedLessonsCount: number;
  completionPercentage: number;
  isLoading: boolean;
}

const LessonContext = createContext<LessonContextProps | undefined>(undefined);

export const LessonProvider: React.FC<LessonProviderProps> = ({
  children,
  lessons,
  activeLesson,
}) => {
  // Suppose useProgress returns { progressData, completeLesson, incompleteLesson, isLoading: progressLoading }
  const {
    progressData,
    completeLesson: markComplete,
    incompleteLesson: markIncomplete,
    isLoading: progressLoading,
  } = useProgress();

  // Local state for isLoading
  // Start as true, so on first render we show a loading state
  const [isLoading, setIsLoading] = useState(true);

  // Generate your derived data
  const sortedLessons = useMemo<LessonWithCompletion[]>(() => {
    if (!lessons || !progressData) return [];
    return lessons
      .map((lesson) => ({
        ...lesson,
        completed: progressData.some(
          (p) => p.lesson_id === lesson.uid && p.completed
        ),
      }))
      .sort(
        (a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0)
      );
  }, [lessons, progressData]);

  const completedLessonsCount = useMemo(
    () => sortedLessons.filter((lesson) => lesson.completed).length,
    [sortedLessons],
  );

  const completionPercentage = useMemo(() => {
    if (!sortedLessons.length) return 0;
    return (completedLessonsCount / sortedLessons.length) * 100;
  }, [sortedLessons, completedLessonsCount]);

  const activeLessonWithCompletion = useMemo<LessonWithCompletion | undefined>(() => {
    if (!activeLesson || !progressData) return undefined;
    return {
      ...activeLesson,
      completed: progressData.some(
        (p) => p.lesson_id === activeLesson.uid && p.completed
      ),
    };
  }, [activeLesson, progressData]);

  const nextLesson = useMemo<LessonWithCompletion | undefined>(() => {
    if (!activeLesson) return undefined;
    const currentIndex = sortedLessons.findIndex(
      (l) => l.uid === activeLesson.uid
    );
    return sortedLessons[currentIndex + 1] || undefined;
  }, [sortedLessons, activeLesson]);

  // A simple effect to determine "are we still loading?"
  // If we define "ready" as:
  //  1) progressLoading = false
  //  2) we have at least one lesson
  //  3) we have an activeLesson
  // Adjust this logic to match what "ready" means in your scenario.
  useEffect(() => {
    const allReady =
      !progressLoading &&
      sortedLessons.length > 0 && // if you allow zero-length lessons, remove this check
      !!activeLessonWithCompletion;

    if (allReady) {
      setIsLoading(false);
    } else {
      // If we lose data or if progressLoading flips back to true, we can re-trigger loading if desired:
      setIsLoading(true);
    }
  }, [progressLoading, sortedLessons, activeLessonWithCompletion]);

  return (
    <LessonContext.Provider
      value={{
        lessons: sortedLessons,
        activeLesson: activeLessonWithCompletion,
        nextLesson,
        completeLesson: () =>
          activeLesson
            ? markComplete({
                lessonId: activeLesson.uid,
                moduleId:
                  (activeLesson.data.module as FilledContentRelationshipField)?.uid || "",
              })
            : undefined,
        incompleteLesson: () =>
          activeLesson
            ? markIncomplete({
                lessonId: activeLesson.uid,
                moduleId:
                  (activeLesson.data.module as FilledContentRelationshipField)?.uid || "",
              })
            : undefined,
        completedLessonsCount,
        completionPercentage,
        isLoading,
      }}
    >
      {children}
    </LessonContext.Provider>
  );
};

export const useLesson = (): LessonContextProps => {
  const context = useContext(LessonContext);
  if (!context) {
    throw new Error("useLesson must be used within a LessonProvider");
  }
  return context;
};
