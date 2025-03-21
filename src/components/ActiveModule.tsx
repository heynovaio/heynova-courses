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
import { findLessonStatus, findProgressStatus } from "@/utils";

interface ActiveModuleProps {
  global: GlobalsDocumentData;
}

const ActiveModule: React.FC<ActiveModuleProps> = ({ global }) => {
  const {
    activeModule,
    activeLessons,
    isLoading,
    incompleteLesson,
    completedLessons,
  } = useModuleFilter();

  const resourcesExist =
    activeModule?.data.slices1 !== undefined &&
    activeModule?.data.slices1?.length > 0;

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
            <TabList className="flex border-b-[1px] w-full">
              <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none w-full">
                {global.overview || "Overview"}
              </Tab>
              {resourcesExist && (
                <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none w-full">
                  {global.resources || "Resources"}
                </Tab>
              )}
              <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none w-full">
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
                      {activeLessons.length > 0 ? (
                        activeLessons.map((lesson, index) => (
                          <PrismicLink
                            document={lesson}
                            key={lesson.uid}
                            className="w-full !p-0 rounded-2xl"
                          >
                            <LessonTile
                              key={lesson.uid}
                              title={
                                lesson.data.meta_title ||
                                lesson.data.title ||
                                `Lesson ${index + 1}`
                              } // TODO: Add label to Prismic
                              content={
                                lesson.data.meta_description || lesson.data.body
                              }
                              time={lesson.data.time_estimate || "None"} // TODO: Add label to Prismic
                              image={
                                lesson.data.meta_image || lesson.data.image
                              }
                              global={global}
                              status={findLessonStatus(
                                lesson,
                                completedLessons,
                                incompleteLesson
                              )}
                            />
                          </PrismicLink>
                        ))
                      ) : (
                        // TODO: Add labels to Prismic
                        <p>
                          No lessons available. Check back later for updated
                          lessons.
                        </p>
                      )}
                    </Container>
                  </Section>
                </div>
              </TabPanel>

              {/* Resources Tab */}
              <TabPanel className="focus focus:rounded-2xl overflow-hidden w-full">
                {resourcesExist ? (
                  <SliceZone
                    slices={activeModule?.data.slices1}
                    components={components}
                    context={{ lang: "en-ca" }}
                  />
                ) : (
                  // TODO: Add label to Prismic.
                  <Section>
                    <Container>
                      <p>No resources available.</p>
                    </Container>
                  </Section>
                )}
              </TabPanel>

              {/* FAQ Tab */}
              <TabPanel className="focus focus:rounded-2xl overflow-hidden w-full">
                {activeModule?.data.slices2 !== undefined &&
                activeModule?.data.slices2?.length > 0 ? (
                  <SliceZone
                    slices={activeModule?.data.slices2}
                    components={components}
                    context={{ lang: "en-ca" }}
                  />
                ) : (
                  // TODO: Add label to Prismic.
                  <Section>
                    <Container>
                      <p>No FAQs available.</p>
                    </Container>
                  </Section>
                )}
              </TabPanel>
            </TabPanels>
          </TabGroup>
        </>
      )}
    </div>
  );
};

export default ActiveModule;
