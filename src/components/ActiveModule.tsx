"use client";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { PrismicLink } from "@prismicio/react";
import React from "react";

const ActiveModule: React.FC = () => {
  const { activeModule, activeLessons, isLoading } = useModuleFilter();
  return (
    <div>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <>
          <h3>{activeModule?.uid || "No active Module"} </h3>
          <div>
            {activeLessons.map((lesson) => (
              <div key={lesson.uid}>
                <PrismicLink document={lesson}>{lesson.uid}</PrismicLink>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ActiveModule;
