"use client";
import { useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import {
  ModuleFilter,
  module_filters,
  module_filters_list,
} from "@/constants/module-filters";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { ModuleTile } from "./ModuleTile";

const ModulesList: React.FC = () => {
  const { filter, setFilter, filteredModules, setActiveModule, activeModule } =
    useModuleFilter();
  const searchParams = useSearchParams();
  const module = searchParams.get("moduleId"); // TODO: This doesn't work yet. Get the moduleId from the URL search params and it will set it as the active module.

  useEffect(() => {
    console.log("Module from URL:", module);
    if (module) {
      console.log("Setting active module:", module);
      setActiveModule(module);
    }
  }, [module, setActiveModule]);

  return (
    <div className="flex gap-10 flex-col">
      {/* Filter List */}
      <div className="flex justify-evenly">
        {module_filters_list.map((filterKey: ModuleFilter) => (
          <button
            key={filterKey}
            onClick={() => setFilter(filterKey)}
            className={`${filter === filterKey ? "bg-light-blue" : ""} rounded-lg px-7 py-1`}
          >
            {module_filters[filterKey]}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-7">
        {filteredModules.map((module) => (
          <ModuleTile
            key={module.uid}
            title={module.data.title || module.uid}
            time={module.data.time_estimate}
            image={module.data.image}
            onClick={() => setActiveModule(module.uid)}
            // TODO: Add progress
          />
        ))}
      </div>
    </div>
  );
};

export default ModulesList;
