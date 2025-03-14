"use client";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { PrismicLink, SliceZone } from "@prismicio/react";
import React from "react";
import { Container, LessonTile, Section } from "@/components";
import { TabGroup, Tab, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { components } from "@/slices";
import { GlobalsDocumentData } from "../../prismicio-types";

interface ActiveModuleProps {
  global: GlobalsDocumentData;
}

const ActiveModule: React.FC<ActiveModuleProps> = ({global}) => {
  const { activeModule, activeLessons, isLoading } = useModuleFilter();

  return (
    <div className="bg-white">
      {isLoading ? (
        <div>{global.loading || "Loading"}...</div>
      ) : (
        <>
          {/* Title */}
          <h3>{activeModule?.data.title || "No active Module"}</h3>

          {/* Tabs */}
          <TabGroup className="flex flex-col">
            <TabList className="grid grid-cols-3 border-b-[1px]">
              <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none">
                {global.overview || "Overview"}
              </Tab>
              <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none">
                {global.resources || "Resources"}
              </Tab>
              <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none">
                {global.faq || "FAQ"}
              </Tab>
            </TabList>
            <TabPanels>
              {/* Overview Tab */}
              <TabPanel className="focus focus:rounded-2xl overflow-hidden">
                <div className="flex flex-col">
                  <SliceZone
                    slices={activeModule?.data.slices}
                    components={components}
                    context={{ lang: "en-ca" }}
                  />
                  <Section>
                    <Container containerClassName="flex flex-col gap-7">
                      <h3>{global.module_lessons || "Module Lessons"}</h3>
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
                            global={global}
                          />
                        </PrismicLink>
                      ))}
                    </Container>
                  </Section>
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
