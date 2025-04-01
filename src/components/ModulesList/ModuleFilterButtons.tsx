import {
  module_filters_list,
  ModuleFilter,
} from "@/constants/module-filters";
import { useLabels } from "@/providers/LabelProvider";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import React from "react";

export const ModuleFiltersButtons = () => {
  const { filter, setFilter, filterCounts } = useModuleFilter();
  const { all, active, completed, not_started } = useLabels();
  
  const module_filters: Record<ModuleFilter, string> = {
    all: all || "All",
    active: active || "In Progress",
    completed: completed || "Completed",
    "not-started": not_started || "Not Started",
  };

  return (
    <div className="flex flex-nowrap sm:gap-2 px-0 md:px-2 py-2 module-filter-buttons">
      {module_filters_list.map((filterKey: ModuleFilter) => (
        <button
          key={filterKey}
          onClick={() => setFilter(filterKey)}
          className={`
          ${filter === filterKey ? "bg-light-blue" : ""}
          btn hover:outline hover:outline-black hover:bg-white
          md:whitespace-nowrap p-2 text-wrap md:p-4 grow
        `}
        >
          <span className="!font-[700] text-large">
            {module_filters[filterKey]} ({filterCounts[filterKey]})
          </span>
        </button>
      ))}
    </div>
  );
};
