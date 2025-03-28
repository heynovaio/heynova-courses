"use client";

import React, {
  createContext,
  useContext,
  ReactNode,
  useMemo,
  useState,
  useEffect,
} from "react";
import { LessonPageDocument, ModuleDocument } from "../../prismicio-types";
import { useProgress } from "@/hooks/useProgress";
import { FilledContentRelationshipField } from "@prismicio/client";
import { useLessonProgress } from "@/hooks/useLessonProgress";

interface LessonProviderProps {
  children: ReactNode;
  lessons?: LessonPageDocument[];
  activeLesson?: LessonPageDocument;
  nextModuleLesson?: LessonPageDocument ;
}

interface LessonWithCompletion extends LessonPageDocument {
  completed: boolean;
}

interface LessonContextProps {
  lessons: LessonWithCompletion[];
  activeLesson: LessonWithCompletion | undefined;
  nextLesson: LessonWithCompletion | undefined;
  nextModuleLesson: LessonPageDocument | undefined;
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
  nextModuleLesson,
}) => {
  const {
    progressData,
    completeLesson: markComplete,
    incompleteLesson: markIncomplete,
    isLoading: progressLoading,
  } = useProgress();

  const { saveLessonUids, removeLesson } = useLessonProgress();

  const [isLoading, setIsLoading] = useState(true);

  const sortedLessons = useMemo<LessonWithCompletion[]>(() => {
    if (!lessons || !progressData) return [];
    return lessons
      .map((lesson) => ({
        ...lesson,
        completed: progressData.some(
          (p) => p.lesson_id === lesson.uid && p.completed,
        ),
      }))
      .sort(
        (a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0),
      );
  }, [lessons, progressData]);

  const completedLessonsCount = useMemo(
    () => sortedLessons.filter((lesson) => lesson.completed).length,
    [sortedLessons],
  );

  const completionPercentage = useMemo(() => {
    if (!sortedLessons.length) return 0;
    const percentage = (completedLessonsCount / sortedLessons.length) * 100;
    if (percentage === 100) {
      removeLesson();
    }
    return percentage;
  }, [sortedLessons, completedLessonsCount]);

  const activeLessonWithCompletion = useMemo<
    LessonWithCompletion | undefined
  >(() => {
    if (!activeLesson || !progressData) return undefined;
    return {
      ...activeLesson,
      completed: progressData.some(
        (p) => p.lesson_id === activeLesson.uid && p.completed,
      ),
    };
  }, [activeLesson, progressData]);

  const nextLesson = useMemo<LessonWithCompletion | undefined>(() => {
    if (!activeLesson) return undefined;
    const currentIndex = sortedLessons.findIndex(
      (l) => l.uid === activeLesson.uid,
    );
    return sortedLessons[currentIndex + 1] || undefined;
  }, [sortedLessons, activeLesson]);

  const handleCompleteLesson = async() => {
    if (activeLesson) {
      const lessonId = activeLesson.uid;
      const moduleId =
        (activeLesson.data.module as FilledContentRelationshipField)?.uid || "";
      const nextLessonId = nextLesson?.uid || null;

      markComplete({
        lessonId,
        moduleId,
      });
      console.log("moduleId", moduleId);
      console.log("nextLessonId", nextLessonId);
      console.log("lessonId", lessonId);
      saveLessonUids(moduleId, nextLessonId);
    }
  };

  const handleRemoveLesson = async() => {
    if (activeLesson) {
      const lessonId = activeLesson.uid;
      const moduleId =
        (activeLesson.data.module as FilledContentRelationshipField)?.uid || "";
      markIncomplete({
        lessonId,
        moduleId,
      });
    }
  }

  useEffect(() => {
    if (activeLesson) {
      const lessonId = activeLesson?.uid;
      const moduleId =
        (activeLesson.data.module as FilledContentRelationshipField)?.uid || "";
      saveLessonUids(moduleId, lessonId);
    }
  }, [activeLesson]);

  useEffect(() => {
    const allReady =
      !progressLoading &&
      sortedLessons.length > 0 &&
      !!activeLessonWithCompletion;

    if (allReady) {
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }
  }, [progressLoading, sortedLessons, activeLessonWithCompletion]);

  return (
    <LessonContext.Provider
      value={{
        lessons: sortedLessons,
        activeLesson: activeLessonWithCompletion,
        nextLesson,
        nextModuleLesson,
        completeLesson: handleCompleteLesson,
        incompleteLesson: handleRemoveLesson,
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
