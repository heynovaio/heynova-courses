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

interface LessonContextProps {
  lessons: LessonPageDocument[];
  activeLesson: LessonPageDocument | undefined;
  nextLesson: LessonPageDocument | undefined;
  isCompleted: boolean;
  completeLesson: () => void;
}

const LessonContext = createContext<LessonContextProps | undefined>(undefined);

export const LessonProvider: React.FC<LessonProviderProps> = ({
  children,
  lessons,
  activeLesson,
}) => {
  const { progressData, completeLesson } = useProgress();

  const sortedLessons = useMemo(
    () =>
      lessons.sort(
        (a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0),
      ),
    [lessons],
  );

  const isCompleted = useMemo(() => {
    return progressData.some(
      (p) => p.lesson_id === activeLesson.uid && p.completed,
    );
  }, [progressData, activeLesson]);

  const nextLesson = useMemo(() => {
    const currentIndex = sortedLessons.findIndex(
      (lesson) => lesson.uid === activeLesson.uid,
    );
    return sortedLessons[currentIndex + 1] || undefined;
  }, [sortedLessons, activeLesson]);

  return (
    <LessonContext.Provider
      value={{
        lessons: sortedLessons,
        activeLesson,
        nextLesson,
        isCompleted,
        completeLesson: () =>
          completeLesson({
            lessonId: activeLesson.uid,
            moduleId:
              (activeLesson.data.module as FilledContentRelationshipField)
                ?.uid || "",
          }),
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
