"use client";
import {
  ModuleFilter,
  module_filters,
  module_filters_list,
} from "@/constants/module-filters";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import React from "react";
import { ModuleTile } from "./ModuleTile";

const ModulesList: React.FC = () => {
  const { filter, setFilter, filteredModules, setActiveModule } =
    useModuleFilter();

  console.log("filteredModules", filteredModules[0]);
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
            {/* TODO: Figure out translations */}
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
