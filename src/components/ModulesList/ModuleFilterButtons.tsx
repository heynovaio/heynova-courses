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
    <div className="flex sm:flex-nowrap gap-2 p-2">
      {module_filters_list.map((filterKey: ModuleFilter) => (
        <button
          key={filterKey}
          onClick={() => setFilter(filterKey)}
          className={`
          ${filter === filterKey ? "bg-light-blue" : ""}
          btn hover:outline hover:outline-black hover:bg-white
          md:whitespace-nowrap p-4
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
