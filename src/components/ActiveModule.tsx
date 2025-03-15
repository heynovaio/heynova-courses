"use client";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { PrismicLink, SliceZone } from "@prismicio/react";
import React from "react";
import {
  Container,
  LessonTile,
  Loading,
  ModuleToLessonButton,
  Section,
} from "@/components";
import { TabGroup, Tab, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { components } from "@/slices";
import { GlobalsDocumentData } from "../../prismicio-types";
import Link from "next/link";
import { findProgressStatus } from "@/utils";

interface ActiveModuleProps {
  global: GlobalsDocumentData;
}

const ActiveModule: React.FC<ActiveModuleProps> = ({ global }) => {
  const { activeModule, activeLessons, isLoading, incompleteLesson } =
    useModuleFilter();

  return (
    <div className="bg-white flex items-center justify-center flex-col w-full">
      {isLoading ? (
        <Loading text={global.loading} />
      ) : (
        <>
          <div className="self-start">
            <ModuleToLessonButton
              buttonState={findProgressStatus({
                progressPercentage: activeModule?.progressPercentage || 0,
              })}
              incompleteLessonUrl={incompleteLesson?.url}
              firstLessonUrl={activeLessons[0]?.url}
            />
          </div>

          {/* Tabs */}
          <TabGroup className="flex flex-col mb-7 w-full">
            <TabList className="grid grid-cols-3 border-b-[1px] w-full">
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
            <TabPanels className="w-full">
              {/* Overview Tab */}
              <TabPanel className="focus focus:rounded-2xl overflow-hidden w-full">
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
              <TabPanel className="focus focus:rounded-2xl overflow-hidden w-full">
                <SliceZone
                  slices={activeModule?.data.slices1}
                  components={components}
                  context={{ lang: "en-ca" }}
                />
              </TabPanel>

              {/* FAQ Tab */}
              <TabPanel className="focus focus:rounded-2xl overflow-hidden w-full">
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
