"use client";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import React from "react";

const ActiveModule: React.FC = () => {
  const { activeModule, activeLessons } = useModuleFilter();
  return (
    <div>
      <h3>{activeModule?.uid || "No active Module"} </h3>

      <div>
        {activeLessons.map((lesson) => (
          <div key={lesson.uid}>
            <h4>{lesson.uid}</h4>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActiveModule;
