"use client";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { PrismicLink } from "@prismicio/react";
import React from "react";
import { LessonTile } from "@/components";

const ActiveModule: React.FC = () => {
  const { activeModule, activeLessons, isLoading } = useModuleFilter();
  return (
    <div>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <>
          <h3>{activeModule?.uid || "No active Module"} Lessons </h3>
          <div className="flex flex-col gap-7">
            {activeLessons.map((lesson) => (
              <PrismicLink
                document={lesson}
                key={lesson.uid}
                className="w-full"
              >
                <LessonTile
                  key={lesson.uid}
                  title={lesson.data.meta_title}
                  content={lesson.data.meta_description}
                  time={lesson.data.time_estimate}
                  image={lesson.data.meta_image}
                />
              </PrismicLink>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ActiveModule;
