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
  progressPercentage?: number;
};
const ModuleFilterContext = createContext<{
  filter: ModuleFilter;
  setFilter: (filter: ModuleFilter) => void;
  filteredModules: ExtendedModuleDocument[];
  activeModule: ExtendedModuleDocument | null;
  setActiveModule: (moduleId: string | null) => void;
  activeLessons: LessonPageDocument[];
  incompleteLesson: LessonPageDocument | null;
  completedLessons: LessonPageDocument[] | null;
  isLoading: boolean;
}>({
  filter: "all",
  setFilter: () => {},
  filteredModules: [],
  activeModule: null,
  setActiveModule: () => {},
  activeLessons: [],
  incompleteLesson: null,
  completedLessons: [],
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

  const sortedModules = useMemo(
    () =>
      [...modules].sort(
        (a, b) => (a.data.module_number || 0) - (b.data.module_number || 0),
      ),
    [modules],
  );

  const modulesWithLessons = useMemo(
    () =>
      sortedModules.map((module) => {
        const moduleLessons = lessons
          .filter(
            (lesson) =>
              (lesson.data.module as FilledContentRelationshipField).uid ===
              module.uid,
          )
          .sort(
            (a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0),
          );

        // Find completed lessons for this module
        const completedLessons = moduleLessons.filter((lesson) =>
          progressData.some((p) => p.lesson_id === lesson.uid && p.completed),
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
          completedLessons, // Add completed lessons to the module
          progressPercentage,
        };
      }),
    [sortedModules, lessons, progressData],
  );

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
          (m) => m.progressPercentage > 0 && m.progressPercentage < 100,
        );
    }
  }, [filter, modulesWithLessons]);

  useEffect(() => {
    if (!modulesWithLessons.length) return;

    const moduleUidFromUrl = searchParams.get("module");

    if (moduleUidFromUrl) {
      setActiveModule(moduleUidFromUrl);
    } else {
      const firstIncompleteModule = modulesWithLessons.find(
        (m) => m.progressPercentage < 100,
      );
      const fallbackModule = modulesWithLessons[modulesWithLessons.length - 1];

      setActiveModule(
        firstIncompleteModule?.uid || fallbackModule?.uid || null,
      );
    }

    setIsLoading(false);
  }, [searchParams, modulesWithLessons]);

  const activeLessons = useMemo(() => {
    if (!activeModule) return [];
    return (
      modulesWithLessons.find((m) => m.uid === activeModule)?.lessons || []
    );
  }, [activeModule, modulesWithLessons]);

  const incompleteLesson = useMemo(() => {
    if (!activeModule) return null;

    const activeModuleData = modulesWithLessons.find(
      (m) => m.uid === activeModule,
    );
    if (!activeModuleData || activeModuleData.progressPercentage === 100) {
      return null;
    }

    return (
      activeModuleData.lessons.find(
        (lesson) =>
          !progressData.some((p) => p.lesson_id === lesson.uid && p.completed),
      ) || null
    );
  }, [activeModule, modulesWithLessons, progressData]);

  // Get all completed lessons across all modules
  const completedLessons = useMemo(() => {
    return modulesWithLessons.flatMap((module) => module.completedLessons);
  }, [modulesWithLessons]);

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
      incompleteLesson,
      completedLessons,
      isLoading,
    }),
    [
      filter,
      filteredModules,
      activeModule,
      modulesWithLessons,
      activeLessons,
      incompleteLesson,
      completedLessons,
      isLoading,
    ],
  );

  return (
    <ModuleFilterContext.Provider value={contextValue}>
      {children}
    </ModuleFilterContext.Provider>
  );
};

export const useModuleFilter = () => useContext(ModuleFilterContext);
