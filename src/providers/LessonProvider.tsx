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
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useNextModuleLesson } from "@/hooks/useNextModule";
import { useLessonsByModule } from "@/utils/getLessonsByModule";
import { useAppendToMultiSelectField } from "@/utils/airtable";
import { useAuth } from "./AuthProvider";

interface LessonProviderProps {
  children: ReactNode;
  activeLesson?: LessonPageDocument;
  moduleNumber: number;
  lang: string;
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
  activeLesson,
  moduleNumber,
  lang,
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

  const { data: nextModuleLesson, isLoading: nextLessonLoading } = useNextModuleLesson({
    moduleNumber,
    lang,
  });

  const moduleId = (activeLesson?.data.module as FilledContentRelationshipField)?.id || "";

  const {
    data: lessonsData = [],
    isLoading: lessonsLoading,
  } = useLessonsByModule(moduleId, lang);

  const [isLoading, setIsLoading] = useState(true);

  const sortedLessons = useMemo<LessonWithCompletion[]>(() => {
    if (!lessonsData || !progressData) return [];
    return lessonsData
      .map((lesson) => ({
        ...lesson,
        completed: progressData.some((p) => p.lesson_id === lesson.uid && p.completed),
      }))
      .sort((a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0));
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
        sortedLessons.filter((lesson) => lesson.uid !== lessonId && lesson.completed).length + 1 ===
        sortedLessons.length;
  
      console.log('userType', userType);
      console.log('allCompleted', allCompleted);
      if (allCompleted && userType === "Teacher") {
        const recordId = userId; 
        const fieldId = "Nunavut Orientation Modules Completed";
        const moduleLabel = `Module ${moduleNumber}`;
  
        if (recordId) {
          appendToAirtable({
            tableName: "teachers",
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
      !nextLessonLoading &&
      !lessonsLoading &&
      (activeLesson ? !!activeLessonWithCompletion : true) &&
      true;

    setIsLoading(!allReady);
  }, [
    progressLoading,
    nextLessonLoading,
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
        nextModuleLesson: nextModuleLesson ?? undefined,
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
