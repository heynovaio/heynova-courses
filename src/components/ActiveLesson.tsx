"use client";

import { SliceZone } from "@prismicio/react";
import React from "react";
import {
  LessonButtons,
  LessonHero,
  LessonTitleBox,
  Loading,
} from "@/components";
import { components } from "@/slices";
import { GlobalsDocumentData } from "../../prismicio-types";
import { useLesson } from "@/providers/LessonProvider";
import { PrintButton } from "./Buttons/PrintButton";
import { AudioButton } from "./Buttons/AudioButton";
import { isFilled } from "@prismicio/client";

interface ActiveLessonProps {
  global: GlobalsDocumentData;
}

const ActiveLesson: React.FC<ActiveLessonProps> = ({ global }) => {
  const { activeLesson, completionPercentage, isLoading } = useLesson();

  const moduleTitle = isFilled.contentRelationship(activeLesson?.data.module)
    ? (activeLesson?.data.module as any).data?.title || ""
    : "";

  return (
    <>
      <div>
        <LessonTitleBox
          title={`${moduleTitle}`}
          progress={Math.round(completionPercentage || 0)}
        />
      </div>
      <div className="px-6 bg-white pb-8">
        <div className="bg-white flex flex-row gap-2 p-4">
          {activeLesson?.data.audio_button && <AudioButton />}
          <PrintButton />
        </div>
        <div className="bg-white flex items-center justify-center flex-col w-full">
          {isLoading ? (
            <Loading text={global.loading} fullHeight={true} />
          ) : (
            <>
              <LessonHero page={activeLesson?.data} />
              <SliceZone
                slices={activeLesson?.data.slices}
                components={components}
              />
            </>
          )}
        </div>
      </div>
      <LessonButtons global={global} />
    </>
  );
};

export default ActiveLesson;
