"use client";
import {
  ModuleFilter,
  module_filters,
  module_filters_list,
} from "@/constants/module-filters";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import React from "react";

const ModulesList: React.FC = () => {
  const { filter, setFilter, filteredModules, setActiveModule } =
    useModuleFilter();

  console.log("filteredModules", filteredModules);
  return (
    <div>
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

      <div>
        {filteredModules.map((module) => (
          <div key={module.uid}>
            <button onClick={() => setActiveModule(module.uid)}>
              {module.uid}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModulesList;
