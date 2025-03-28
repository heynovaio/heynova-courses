import {
  module_filters_list,
  ModuleFilter,
  module_filters,
} from "@/constants/module-filters";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import React from "react";

export const ModuleFiltersButtons = () => {
  const { filter, setFilter, filterCounts } = useModuleFilter();

  return (
    <div className="flex flex-nowrap gap-1 sm:gap-2 px-0 md:px-2 py-2">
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
