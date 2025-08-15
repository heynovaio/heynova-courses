"use client";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { PrismicLink, SliceZone } from "@prismicio/react";
import React from "react";
import {
  Container,
  LessonTile,
  LessonTitleBox,
  Loading,
  ModuleToLessonButton,
  Section,
} from "@/components";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";

import { TabGroup, Tab, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { components } from "@/slices";
import { GlobalsDocumentData } from "../../prismicio-types";
import { findLessonStatus, findProgressStatus } from "@/utils";

interface ActiveModuleProps {
  global: GlobalsDocumentData;
  lang: string; // Add lang to the props
}

const ActiveModule: React.FC<ActiveModuleProps> = ({ global, lang }) => {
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

  const FAQExist =
    activeModule?.data.slices2 !== undefined &&
    activeModule?.data.slices2?.length > 0;

  const onlyOverview = !resourcesExist && !FAQExist;

  return (
    <div>
      <div>
        <LessonTitleBox
          title={`${activeModule?.data.title}`}
          progress={activeModule?.progressPercentage || 0}
          showProgressBar={!!(activeModule && activeModule.lessons.length > 0)}
          global={global}
        />
      </div>
      <div className="px-6 bg-white">
        <div className="bg-white flex items-center justify-center flex-col w-full">
          {isLoading ? (
            <Loading text={global.loading} />
          ) : (
            <>
              <div className="self-start">
                {activeLessons.length > 0 && (
                  <ModuleToLessonButton
                    buttonState={findProgressStatus({
                      progressPercentage: activeModule?.progressPercentage || 0,
                    })}
                    global={global}
                    incompleteLessonUrl={incompleteLesson?.url}
                    firstLessonUrl={activeLessons[0]?.url}
                  />
                )}
              </div>

              {onlyOverview ? (
                <div className="w-full py-3 print:py-0 print:my-0 bg-white">
                  <div className="focus focus:rounded-2xl overflow-hidden w-full">
                    <div className="flex flex-col">
                      <SliceZone
                        slices={activeModule?.data.slices}
                        components={components}
                        context={{ lang }}
                      />
                      <Section>
                        <Container containerClassName="flex flex-col gap-7">
                          {activeLessons.length > 0 && (
                            <>
                              <h3>
                                {global.module_lessons || "Module Lessons"}
                              </h3>
                              {activeLessons.map((lesson, index) => (
                                <FixedPrismicLink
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
                                    }
                                    content={
                                      lesson.data.meta_description ||
                                      lesson.data.body
                                    }
                                    time={lesson.data.time_estimate || "None"}
                                    image={
                                      lesson.data.meta_image ||
                                      lesson.data.image
                                    }
                                    global={global}
                                    status={findLessonStatus(
                                      lesson,
                                      completedLessons,
                                      incompleteLesson
                                    )}
                                  />
                                </FixedPrismicLink>
                              ))}
                            </>
                          )}
                        </Container>
                      </Section>
                    </div>
                  </div>
                </div>
              ) : (
                <TabGroup className="flex flex-col mb-7 w-full">
                  <TabList className="flex border-b-[1px] w-full mb-6">
                    <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none w-full">
                      {global.overview || "Overview"}
                    </Tab>
                    {resourcesExist && (
                      <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none w-full">
                        {global.resources || "Resources"}
                      </Tab>
                    )}
                    {FAQExist && (
                      <Tab className="module-tab focus:rounded-t-3xl focus:rounded-b-none w-full">
                        {global.faq || "FAQ"}
                      </Tab>
                    )}
                  </TabList>
                  <TabPanels className="w-full py-3 print:py-0 print:my-0 bg-white">
                    <TabPanel className="focus focus:rounded-2xl overflow-hidden w-full">
                      <div className="flex flex-col">
                        <SliceZone
                          slices={activeModule?.data.slices}
                          components={components}
                          context={{ lang }}
                        />
                        <Section>
                          <Container containerClassName="flex flex-col gap-7">
                            {activeLessons.length > 0 && (
                              <>
                                <h3>
                                  {global.module_lessons || "Module Lessons"}
                                </h3>
                                {activeLessons.map((lesson, index) => (
                                  <FixedPrismicLink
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
                                      }
                                      content={
                                        lesson.data.meta_description ||
                                        lesson.data.body
                                      }
                                      time={lesson.data.time_estimate || "None"}
                                      image={
                                        lesson.data.meta_image ||
                                        lesson.data.image
                                      }
                                      global={global}
                                      status={findLessonStatus(
                                        lesson,
                                        completedLessons,
                                        incompleteLesson
                                      )}
                                    />
                                  </FixedPrismicLink>
                                ))}
                              </>
                            )}
                          </Container>
                        </Section>
                      </div>
                    </TabPanel>
                    {resourcesExist && (
                      <TabPanel className="focus focus:rounded-2xl overflow-hidden w-full">
                        <SliceZone
                          slices={activeModule?.data.slices1}
                          components={components}
                          context={{ lang }}
                        />
                      </TabPanel>
                    )}
                    {FAQExist && (
                      <TabPanel className="focus focus:rounded-2xl overflow-hidden w-full">
                        <SliceZone
                          slices={activeModule?.data.slices2}
                          components={components}
                          context={{ lang }}
                        />
                      </TabPanel>
                    )}
                  </TabPanels>
                </TabGroup>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveModule;
