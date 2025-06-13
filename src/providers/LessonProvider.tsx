"use client";

import React, {
  createContext,
  useContext,
  ReactNode,
  useMemo,
  useState,
  useEffect,
} from "react";
import {
  LessonPageDocument,
  LessonQuizPageDocument,
  LessonFeedbackPageDocument,
  ModuleDocument,
} from "../../prismicio-types";
import { useProgress } from "@/hooks/useProgress";
import { FilledContentRelationshipField } from "@prismicio/client";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useNextModule } from "@/hooks/useNextModule";
import { useLessonsByModule } from "@/utils/getLessonsByModule";
import { useAppendToMultiSelectField } from "@/utils/airtable";
import { useAuth } from "./AuthProvider";

interface LessonProviderProps {
  children: ReactNode;
  activeLesson?:
    | LessonPageDocument
    | LessonQuizPageDocument
    | LessonFeedbackPageDocument;
  moduleNumber: number;
  lang: string;
  airtableModuleCompletedFieldId: string | undefined;
}

type AnyLessonDocument =
  | LessonPageDocument
  | LessonQuizPageDocument
  | LessonFeedbackPageDocument;

type LessonWithCompletion = AnyLessonDocument & { completed: boolean };

interface LessonContextProps {
  lessons: LessonWithCompletion[];
  activeLesson: LessonWithCompletion | undefined;
  nextLesson: LessonWithCompletion | undefined;
  nextModule: ModuleDocument | undefined;
  completeLesson: () => void;
  incompleteLesson: () => void;
  completedLessonsCount: number;
  completionPercentage: number;
  isLoading: boolean;
}

const LessonContext = createContext<LessonContextProps | undefined>(undefined);

export const LessonProvider: React.FC<LessonProviderProps> = ({
  children,
  activeLesson,
  moduleNumber,
  lang,
  airtableModuleCompletedFieldId,
}) => {
  const {
    progressData,
    completeLesson: markComplete,
    incompleteLesson: markIncomplete,
    isLoading: progressLoading,
  } = useProgress();

  const { userId, userType } = useAuth();
  const { saveLessonDoc, removeLesson } = useLessonProgress();
  const { mutate: appendToAirtable } = useAppendToMultiSelectField();

  const { data: nextModule, isLoading: nextModuleLoading } = useNextModule({
    moduleNumber,
    lang,
  });

  const moduleId =
    (activeLesson?.data.module as FilledContentRelationshipField)?.id || "";

  const { data: lessonsData = [], isLoading: lessonsLoading } =
    useLessonsByModule(moduleId, lang);

  const [isLoading, setIsLoading] = useState(true);

  const sortedLessons = useMemo<LessonWithCompletion[]>(() => {
    if (!lessonsData || !progressData) return [];
    return lessonsData
      .map((lesson) => ({
        ...lesson,
        completed: progressData.some(
          (p) => p.lesson_id === lesson.uid && p.completed
        ),
      }))
      .sort(
        (a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0)
      );
  }, [lessonsData, progressData]);

  const completedLessonsCount = useMemo(() => {
    return sortedLessons.filter((lesson) => lesson.completed).length;
  }, [sortedLessons]);

  const completionPercentage = useMemo(() => {
    if (!sortedLessons.length) return 0;
    const percentage = (completedLessonsCount / sortedLessons.length) * 100;
    if (percentage === 100) {
      removeLesson();
    }
    return percentage;
  }, [sortedLessons, completedLessonsCount, removeLesson]);

  const activeLessonWithCompletion = useMemo<
    LessonWithCompletion | undefined
  >(() => {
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

  const handleCompleteLesson = async () => {
    if (activeLesson) {
      const lessonId = activeLesson.uid;
      const moduleRelUid =
        (activeLesson.data.module as FilledContentRelationshipField)?.uid || "";

      markComplete({ lessonId, moduleId: moduleRelUid });

      if (nextLesson) {
        saveLessonDoc(nextLesson);
      } else {
        removeLesson();
      }

      const allCompleted =
        sortedLessons.filter(
          (lesson) => lesson.uid !== lessonId && lesson.completed
        ).length +
          1 ===
        sortedLessons.length;

      if (allCompleted && (userType === "Teacher" || userType === "Team")) {
        const recordId = userId;
        const fieldId = airtableModuleCompletedFieldId;
        const moduleLabel =
          activeLesson.type === "lesson_feedback_page"
            ? "Feedback"
            : `Module ${moduleNumber}`;
        const tableName = userType === "Teacher" ? "Teachers" : "Team";

        if (recordId && fieldId) {
          appendToAirtable({
            tableName,
            recordId,
            fieldId,
            newValue: moduleLabel,
          });
        }
      }
    }
  };

  const handleRemoveLesson = async () => {
    if (activeLesson) {
      const lessonId = activeLesson.uid;
      const moduleRelUid =
        (activeLesson.data.module as FilledContentRelationshipField)?.uid || "";
      markIncomplete({ lessonId, moduleId: moduleRelUid });
    }
  };

  useEffect(() => {
    if (activeLesson) {
      saveLessonDoc(activeLesson);
    }
  }, [activeLesson, saveLessonDoc]);

  useEffect(() => {
    const allReady =
      !progressLoading &&
      !nextModuleLoading &&
      !lessonsLoading &&
      (activeLesson ? !!activeLessonWithCompletion : true);

    setIsLoading(!allReady);
  }, [
    progressLoading,
    nextModuleLoading,
    lessonsLoading,
    sortedLessons,
    activeLesson,
    activeLessonWithCompletion,
  ]);

  return (
    <LessonContext.Provider
      value={{
        lessons: sortedLessons,
        activeLesson: activeLessonWithCompletion,
        nextLesson,
        nextModule: nextModule ?? undefined,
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
