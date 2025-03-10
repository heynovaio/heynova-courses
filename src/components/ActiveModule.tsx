"use client";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { PrismicLink, SliceZone } from "@prismicio/react";
import React from "react";
import { LessonTile } from "@/components";
import { TabGroup, Tab, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { components } from "@/slices";

const ActiveModule: React.FC = () => {
  const { activeModule, activeLessons, isLoading } = useModuleFilter();

  console.log("activeModule", activeModule);
  return (
    <div className="bg-white">
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <>
          {/* Title */}
          <h3>{activeModule?.data.title || "No active Module"} Lessons</h3>

          {/* Tabs */}
          <TabGroup className="flex flex-col gap-7">
            <TabList className="grid grid-cols-3 border-b-[1px]">
              {/* TODO: Add labels to Prismic */}
              <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none">
                Overview
              </Tab>
              <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none">
                Resources
              </Tab>
              <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none">
                FAQ
              </Tab>
            </TabList>
            <TabPanels>
              {/* Overview Tab */}
              <TabPanel className="focus focus:rounded-2xl">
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
                  <SliceZone
                    slices={activeModule?.data.slices}
                    components={components}
                    context={{ lang: "en-ca" }}
                  />
                </div>
              </TabPanel>

              {/* Resources Tab */}
              <TabPanel className="focus focus:rounded-2xl overflow-hidden">
                <SliceZone
                  slices={activeModule?.data.slices1}
                  components={components}
                  context={{ lang: "en-ca" }}
                />
              </TabPanel>

              {/* FAQ Tab */}
              <TabPanel className="focus focus:rounded-2xl overflow-hidden">
                <SliceZone
                  slices={activeModule?.data.slices2}
                  components={components}
                  context={{ lang: "en-ca" }}
                />
              </TabPanel>
            </TabPanels>
          </TabGroup>
        </>
      )}
    </div>
  );
};

export default ActiveModule;
