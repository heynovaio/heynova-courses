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
import { LessonPageDocument, ModuleDocument } from "../../prismicio-types";
import { FilledContentRelationshipField } from "@prismicio/client";
import { ModuleFilter } from "@/constants/module-filters";

export type ExtendedModuleDocument = ModuleDocument & {
  progressPercentage: number;
};

const ModuleFilterContext = createContext<{
  filter: ModuleFilter;
  setFilter: (filter: ModuleFilter) => void;
  filteredModules: ModuleDocument[];
  activeModule: ExtendedModuleDocument | null;
  setActiveModule: (moduleId: string | null) => void;
  activeLessons: LessonPageDocument[];
  incompleteLesson: LessonPageDocument | null;
  isLoading: boolean;
}>({
  filter: "all",
  setFilter: () => {},
  filteredModules: [],
  activeModule: null,
  setActiveModule: () => {},
  activeLessons: [],
  incompleteLesson: null,
  isLoading: true,
});

export const ModuleFilterProvider = ({
  children,
  modules,
  lessons,
}: {
  children: ReactNode;
  modules: ExtendedModuleDocument[];
  lessons: LessonPageDocument[];
}) => {
  const [filter, setFilter] = useState<ModuleFilter>("all");
  const searchParams = useSearchParams();
  const { progressData } = useProgress();

  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      const moduleUidFromUrl = searchParams.get("module");
      if (moduleUidFromUrl) {
        setActiveModule(moduleUidFromUrl);
      }
      setInitialized(true);
    }
  }, [searchParams, initialized]);

  const sortedModules = useMemo(
    () =>
      [...modules].sort(
        (a, b) => (a.data.module_number || 0) - (b.data.module_number || 0)
      ),
    [modules]
  );

  const modulesWithLessons = useMemo(
    () =>
      sortedModules.map((module) => {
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

        const completedLessonsLength = completedLessons.length;

        const totalLessons = moduleLessons.length;
        const progressPercentage =
          totalLessons > 0
            ? Math.round((completedLessonsLength / totalLessons) * 100)
            : 0;

        return {
          ...module,
          lessons: moduleLessons,
          progressPercentage,
        };
      }),
    [sortedModules, lessons, progressData]
  );

  const filteredModules = useMemo(() => {
    return filter === "all"
      ? modulesWithLessons
      : filter === "not-started"
        ? modulesWithLessons.filter((m) => m.progressPercentage === 0)
        : filter === "completed"
          ? modulesWithLessons.filter((m) => m.progressPercentage === 100)
          : modulesWithLessons.filter(
              (m) => m.progressPercentage > 0 && m.progressPercentage < 100
            );
  }, [filter, modulesWithLessons]);

  useEffect(() => {
    if (!activeModule) {
      const firstIncompleteModule = modulesWithLessons.find(
        (m) => m.progressPercentage < 100
      );
      const fallbackModule = modulesWithLessons[modulesWithLessons.length - 1];

      setActiveModule(
        firstIncompleteModule?.uid || fallbackModule?.uid || null
      );
    }

    setIsLoading(false);
  }, [modulesWithLessons, activeModule]);

  const activeLessons = useMemo(() => {
    return activeModule
      ? modulesWithLessons.find((m) => m.uid === activeModule)?.lessons || []
      : [];
  }, [activeModule, modulesWithLessons]);

  // Find the first incomplete lesson in the active module
  const incompleteLesson = useMemo(() => {
    if (!activeModule) return null;

    const activeModuleData = modulesWithLessons.find(
      (m) => m.uid === activeModule
    );
    
    if (!activeModuleData || activeModuleData.progressPercentage === 100) {
      return null; // No incomplete lessons if module is fully completed
    }

    return (
      activeModuleData.lessons.find((lesson) => {
        return !progressData.some(
          (p) => p.lesson_id === lesson.uid && p.completed
        );
      }) || null
    );
  }, [activeModule, modulesWithLessons, progressData]);

  const handleSetActiveModule = (moduleId: string | null) => {
    setActiveModule(moduleId);
  };

  const contextValue = useMemo(
    () => ({
      filter,
      setFilter,
      filteredModules,
      activeModule:
        modulesWithLessons.find((m) => m.uid === activeModule) || null,
      setActiveModule: handleSetActiveModule,
      activeLessons,
      incompleteLesson, // Add incompleteLesson to the context value
      isLoading,
    }),
    [
      filter,
      filteredModules,
      activeModule,
      activeLessons,
      incompleteLesson,
      isLoading,
    ]
  );

  return (
    <ModuleFilterContext.Provider value={contextValue}>
      {children}
    </ModuleFilterContext.Provider>
  );
};

export const useModuleFilter = () => useContext(ModuleFilterContext);
