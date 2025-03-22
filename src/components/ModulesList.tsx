"use client";
import React from "react";
import {
  ModuleFilter,
  module_filters,
  module_filters_list,
} from "@/constants/module-filters";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { ModuleTile } from "./ModuleTile";
import { GlobalsDocumentData } from "../../prismicio-types";

interface ModuleListProps {
  global: GlobalsDocumentData;
}

const ModulesList: React.FC<ModuleListProps> = ({ global }) => {
  const { filter, setFilter, filteredModules, setActiveModule, activeModule } =
    useModuleFilter();

  return (
    <div className="flex gap-6 flex-col" data-test-id="modules-list">
      {/* Filter List */}
      <div className="flex flex-wrap sm:flex-nowrap gap-1">
        {module_filters_list.map((filterKey: ModuleFilter) => (
          <button
            key={filterKey}
            onClick={() => setFilter(filterKey)}
            className={`${filter === filterKey ? "bg-light-blue" : ""} btn hover:outline hover:outline-black hover:bg-white md:whitespace-nowrap`}
          >
            <span className="!font-[700] text-large">{module_filters[filterKey]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-5">
        {filteredModules.map((module, index) => {
          return (
            <ModuleTile
              key={module.uid}
              title={module.data.title || module.uid || `Module ${index + 1}`} // TODO: Add label to Prismic
              time={module.data.time_estimate || "None"} // TODO: Add label to Prismic
              image={module.data.image}
              onClick={() => setActiveModule(module.uid)}
              global={global}
              progress={module?.progressPercentage || 0}
              open={module.uid === activeModule?.uid}
            />
          );
        })}
      </div>
    </div>
  );
};

export default ModulesList;
