"use client";

import React, { createContext, useContext, ReactNode, useMemo } from "react";
import { LessonPageDocument } from "../../prismicio-types";
import { useProgress } from "@/hooks/useProgress";
import { FilledContentRelationshipField } from "@prismicio/client";

interface LessonProviderProps {
  children: ReactNode;
  lessons: LessonPageDocument[];
  activeLesson: LessonPageDocument;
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
}

const LessonContext = createContext<LessonContextProps | undefined>(undefined);

export const LessonProvider: React.FC<LessonProviderProps> = ({
  children,
  lessons,
  activeLesson,
}) => {
  const { progressData, completeLesson, incompleteLesson } = useProgress();

  const sortedLessons: LessonWithCompletion[] = useMemo(() => {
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

  const completedLessonsCount = useMemo(() => {
    return sortedLessons.filter((lesson) => lesson.completed).length;
  }, [sortedLessons]);

  const completionPercentage = useMemo(() => {
    return sortedLessons.length > 0
      ? (completedLessonsCount / sortedLessons.length) * 100
      : 0;
  }, [completedLessonsCount, sortedLessons.length]);

  const nextLesson = useMemo(() => {
    const currentIndex = sortedLessons.findIndex(
      (lesson) => lesson.uid === activeLesson.uid
    );
    return sortedLessons[currentIndex + 1] || undefined;
  }, [sortedLessons, activeLesson]);

  return (
    <LessonContext.Provider
      value={{
        lessons: sortedLessons,
        activeLesson: {
          ...activeLesson,
          completed: progressData.some(
            (p) => p.lesson_id === activeLesson.uid && p.completed
          ),
        },
        nextLesson,
        completeLesson: () =>
          completeLesson({
            lessonId: activeLesson.uid,
            moduleId:
              (activeLesson.data.module as FilledContentRelationshipField)
                ?.uid || "",
          }),
        incompleteLesson: () =>
          incompleteLesson({
            lessonId: activeLesson.uid,
            moduleId:
              (activeLesson.data.module as FilledContentRelationshipField)
                ?.uid || "",
          }),
        completedLessonsCount,
        completionPercentage,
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
