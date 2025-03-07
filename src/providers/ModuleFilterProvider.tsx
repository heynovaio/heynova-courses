"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import { useProgress } from "@/hooks/useProgress";
import { LessonPageDocument, ModuleDocument } from "../../prismicio-types";
import { FilledContentRelationshipField } from "@prismicio/client";
import { ModuleFilter } from "@/constants/module-filters";

const ModuleFilterContext = createContext<{
  filter: ModuleFilter;
  setFilter: (filter: ModuleFilter) => void;
  filteredModules: ModuleDocument[];
  activeModule: ModuleDocument | null;
  setActiveModule: (moduleId: string | null) => void;
  activeLessons: LessonPageDocument[];
  isLoading: boolean;
}>({
  filter: "all",
  setFilter: () => {},
  filteredModules: [],
  activeModule: null,
  setActiveModule: () => {},
  activeLessons: [],
  isLoading: true,
});

export const ModuleFilterProvider = ({
  children,
  modules,
  lessons,
}: {
  children: ReactNode;
  modules: ModuleDocument[];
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

  const sortedModules = [...modules].sort(
    (a, b) => (a.data.module_number || 0) - (b.data.module_number || 0),
  );

  const modulesWithLessons = sortedModules.map((module) => {
    const moduleLessons = lessons
      .filter(
        (lesson) =>
          (lesson.data.module as FilledContentRelationshipField).uid ===
          module.uid,
      )
      .sort(
        (a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0),
      );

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
      progressPercentage,
    };
  });

  const filteredModules =
    filter === "all"
      ? modulesWithLessons
      : filter === "not-started"
        ? modulesWithLessons.filter((m) => m.progressPercentage === 0)
        : filter === "completed"
          ? modulesWithLessons.filter((m) => m.progressPercentage === 100)
          : modulesWithLessons.filter(
              (m) => m.progressPercentage > 0 && m.progressPercentage < 100,
            );

  // If no URL, set to the first module (uncompleted) in the list
  useEffect(() => {
    if (!activeModule) {
      const firstIncompleteModule = modulesWithLessons.find(
        (m) => m.progressPercentage < 100,
      );
      const fallbackModule = modulesWithLessons[modulesWithLessons.length - 1];

      setActiveModule(
        firstIncompleteModule?.uid || fallbackModule?.uid || null,
      );
    }

    setIsLoading(false);
  }, [modulesWithLessons, activeModule]);

  const activeLessons = activeModule
    ? modulesWithLessons.find((m) => m.uid === activeModule)?.lessons || []
    : [];

  const handleSetActiveModule = (moduleId: string | null) => {
    setActiveModule(moduleId);
  };

  return (
    <ModuleFilterContext.Provider
      value={{
        filter,
        setFilter,
        filteredModules,
        activeModule:
          modulesWithLessons.find((m) => m.uid === activeModule) || null,
        setActiveModule: handleSetActiveModule,
        activeLessons,
        isLoading,
      }}
    >
      {children}
    </ModuleFilterContext.Provider>
  );
};

export const useModuleFilter = () => useContext(ModuleFilterContext);
