"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import { useProgress } from "@/hooks/useProgress";
import {
  LessonPageDocument,
  LessonQuizPageDocument,
  LessonFeedbackPageDocument,
  ModuleDocument,
} from "../../prismicio-types";
import { FilledContentRelationshipField } from "@prismicio/client";
import { ModuleFilter } from "@/constants/module-filters";

export type ExtendedModuleDocument = ModuleDocument & {
  progressPercentage?: number;
  lessons: (
    | LessonPageDocument
    | LessonQuizPageDocument
    | LessonFeedbackPageDocument
  )[];
};

interface ModuleFilterContextValue {
  filter: ModuleFilter;
  setFilter: (filter: ModuleFilter) => void;

  /** The array of modules after applying the current filter */
  filteredModules: ExtendedModuleDocument[];

  /** The active module (based on URL param or fallback) */
  activeModule: ExtendedModuleDocument | null;
  setActiveModule: (moduleId: string | null) => void;

  activeLessons: (
    | LessonPageDocument
    | LessonQuizPageDocument
    | LessonFeedbackPageDocument
  )[];
  incompleteLesson:
    | (LessonPageDocument | LessonQuizPageDocument | LessonFeedbackPageDocument)
    | null;
  completedLessons:
    | (
        | LessonPageDocument
        | LessonQuizPageDocument
        | LessonFeedbackPageDocument
      )[]
    | null;

  /** Are we still initializing/fetching data? */
  isLoading: boolean;

  /** Counts how many modules fall under each filter (all/active/not-started/completed). */
  filterCounts: Record<ModuleFilter, number>;
}

const ModuleFilterContext = createContext<ModuleFilterContextValue>({
  filter: "all",
  setFilter: () => {},
  filteredModules: [],
  activeModule: null,
  setActiveModule: () => {},
  activeLessons: [],
  incompleteLesson: null,
  completedLessons: [],
  isLoading: true,
  filterCounts: {
    all: 0,
    active: 0,
    completed: 0,
    "not-started": 0,
  },
});

export const ModuleFilterProvider = ({
  children,
  modules,
  lessons,
}: {
  children: ReactNode;
  modules: ExtendedModuleDocument[];
  lessons: (
    | LessonPageDocument
    | LessonQuizPageDocument
    | LessonFeedbackPageDocument
  )[];
}) => {
  const [filter, setFilter] = useState<ModuleFilter>("all");
  const searchParams = useSearchParams();
  const { progressData } = useProgress();

  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sort modules by module_number
  const sortedModules = useMemo(() => {
    return [...modules].sort(
      (a, b) => (a.data.module_number || 0) - (b.data.module_number || 0)
    );
  }, [modules]);

  // Merge each module with its lessons + compute progressPercentage
  const modulesWithLessons = useMemo(() => {
    return sortedModules.map((module) => {
      const moduleLessons = lessons
        .filter(
          (lesson) =>
            (lesson.data.module as FilledContentRelationshipField).uid ===
            module.uid
        )
        .sort(
          (a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0)
        );

      const completedLessons = moduleLessons.filter((lesson) =>
        progressData.some((p) => p.lesson_id === lesson.uid && p.completed)
      );

      const completedCount = completedLessons.length;
      const total = moduleLessons.length;
      const progressPercentage =
        total > 0 ? Math.round((completedCount / total) * 100) : 100;

      return {
        ...module,
        lessons: moduleLessons,
        completedLessons,
        progressPercentage,
      };
    });
  }, [sortedModules, lessons, progressData]);

  // Filter modules based on current filter
  const filteredModules = useMemo(() => {
    switch (filter) {
      case "all":
        return modulesWithLessons;
      case "not-started":
        return modulesWithLessons.filter((m) => m.progressPercentage === 0);
      case "completed":
        return modulesWithLessons.filter((m) => m.progressPercentage === 100);
      case "active":
      default:
        return modulesWithLessons.filter(
          (m) => m.progressPercentage > 0 && m.progressPercentage < 100
        );
    }
  }, [filter, modulesWithLessons]);

  // Compute how many modules fall under each filter
  const filterCounts = useMemo(() => {
    const counts: Record<ModuleFilter, number> = {
      all: modulesWithLessons.length,
      active: 0,
      completed: 0,
      "not-started": 0,
    };

    // Tally each category
    for (const mod of modulesWithLessons) {
      if (mod.progressPercentage === 100) {
        counts.completed += 1;
      } else if (mod.progressPercentage === 0) {
        counts["not-started"] += 1;
      } else {
        // if >0 and <100
        counts.active += 1;
      }
    }

    return counts;
  }, [modulesWithLessons]);

  // On mount, figure out which module is "active"
  useEffect(() => {
    if (!modulesWithLessons.length) return;

    const moduleUidFromUrl = searchParams.get("module");
    if (moduleUidFromUrl) {
      setActiveModule(moduleUidFromUrl);
    } else {
      // fallback: pick first incomplete module, else last one
      const firstIncompleteModule = modulesWithLessons.find(
        (m) => m.progressPercentage < 100
      );
      const fallbackModule = modulesWithLessons[modulesWithLessons.length - 1];
      setActiveModule(
        firstIncompleteModule?.uid || fallbackModule?.uid || null
      );
    }

    setIsLoading(false);
  }, [searchParams, modulesWithLessons]);

  // The lessons for the currently active module
  const activeLessons = useMemo(() => {
    if (!activeModule) return [];

    return (
      modulesWithLessons.find((m) => m.uid === activeModule)?.lessons || []
    );
  }, [activeModule, modulesWithLessons]);

  // The first incomplete lesson in the active module (if any)
  const incompleteLesson = useMemo(() => {
    if (!activeModule) return null;

    const activeModData = modulesWithLessons.find(
      (m) => m.uid === activeModule
    );
    if (!activeModData || activeModData.progressPercentage === 100) {
      return null;
    }

    return (
      activeModData.lessons.find(
        (lesson) =>
          !progressData.some((p) => p.lesson_id === lesson.uid && p.completed)
      ) || null
    );
  }, [activeModule, modulesWithLessons, progressData]);

  // All completed lessons across modules
  const completedLessons = useMemo(() => {
    return modulesWithLessons.flatMap((m) => m.completedLessons);
  }, [modulesWithLessons]);

  // Handle setting the active module
  const handleSetActiveModule = (moduleId: string | null) => {
    setActiveModule(moduleId);
  };

  const contextValue = useMemo<ModuleFilterContextValue>(() => {
    const currentActiveModule =
      modulesWithLessons.find((m) => m.uid === activeModule) || null;

    return {
      filter,
      setFilter,

      filteredModules,
      activeModule: currentActiveModule,
      setActiveModule: handleSetActiveModule,

      activeLessons,
      incompleteLesson,
      completedLessons,
      isLoading,
      filterCounts,
    };
  }, [
    filter,
    filteredModules,
    activeModule,
    modulesWithLessons,
    activeLessons,
    incompleteLesson,
    completedLessons,
    isLoading,
    filterCounts,
  ]);

  return (
    <ModuleFilterContext.Provider value={contextValue}>
      {children}
    </ModuleFilterContext.Provider>
  );
};

export const useModuleFilter = () => useContext(ModuleFilterContext);
