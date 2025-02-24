"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useProgress } from "@/hooks/useProgress";
import { LessonPageDocument, ModuleDocument } from "../../prismicio-types";
import { FilledContentRelationshipField } from "@prismicio/client";
import { ModuleFilter } from "@/constants/module-filters";

const ModuleFilterContext = createContext<{
  filter: ModuleFilter; // Update type to ModuleFilter
  setFilter: (filter: ModuleFilter) => void; // Update type to ModuleFilter
  filteredModules: ModuleDocument[];
  activeModule: ModuleDocument | null;
  setActiveModule: (moduleId: string | null) => void;
  activeLessons: LessonPageDocument[];
}>({
  filter: "all" as ModuleFilter, // Update type to ModuleFilter
  setFilter: () => {},
  filteredModules: [],
  activeModule: null,
  setActiveModule: () => {},
  activeLessons: [],
});

export const ModuleFilterProvider = ({
  children,
  modules,
  lessons,
}: {
  children: React.ReactNode;
  modules: ModuleDocument[];
  lessons: LessonPageDocument[];
}) => {
  const [filter, setFilter] = useState<ModuleFilter>("all"); 
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { progressData } = useProgress();

  const moduleUidFromUrl = searchParams.get("module");

  const [activeModule, setActiveModule] = useState<string | null>(moduleUidFromUrl);

  useEffect(() => {
    if (moduleUidFromUrl) {
      setActiveModule(moduleUidFromUrl);
    }
  }, [moduleUidFromUrl]);

  const sortedModules = [...modules].sort((a, b) =>
    (a.data.module_number || 0) - (b.data.module_number || 0)
  );

  const modulesWithLessons = sortedModules.map((module) => {
    const moduleLessons = lessons
      .filter(
        (lesson) => (lesson.data.module as FilledContentRelationshipField).uid === module.uid
      )
      .sort((a, b) => (a.data.lesson_number || 0) - (b.data.lesson_number || 0)); 
    const completedLessons = moduleLessons.filter((lesson) =>
      progressData.some((p) => p.lesson_id === lesson.uid && p.completed)
    ).length;
``
    const moduleProgress =
      completedLessons === 0
        ? "not started"
        : completedLessons === moduleLessons.length
        ? "completed"
        : "started";

    return { ...module, lessons: moduleLessons, progress: moduleProgress };
  });

  const filteredModules =
    filter === "all" ? modulesWithLessons : modulesWithLessons.filter((m) => m.progress === filter);

  const activeLessons = activeModule
    ? modulesWithLessons.find((m) => m.uid === activeModule)?.lessons || []
    : [];

  const handleSetActiveModule = (moduleId: string | null) => {
    setActiveModule(moduleId);

    const newParams = new URLSearchParams(searchParams.toString());
    if (moduleId) {
      newParams.set("module", moduleId);
    } else {
      newParams.delete("module");
    }
    router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
  };

  return (
    <ModuleFilterContext.Provider
      value={{
        filter,
        setFilter,
        filteredModules,
        activeModule: modulesWithLessons.find((m) => m.uid === activeModule) || null,
        setActiveModule: handleSetActiveModule,
        activeLessons,
      }}
    >
      {children}
    </ModuleFilterContext.Provider>
  );
};

export const useModuleFilter = () => useContext(ModuleFilterContext);
