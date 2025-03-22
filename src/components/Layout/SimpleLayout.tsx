"use client";
import React from "react";
import { GlobalsDocument, GlobalsDocumentData } from "../../../prismicio-types";
import { PrismicDocument } from "@prismicio/client";
import LanguageSwitcher from "./LanguageSwitcher";
import LessonButtons from "../Buttons/LessonButtons";
import { Container } from "./Container";
import { TitleBox } from "../TitleBox/TitleBox";
import { Breadcrumb } from "../Breadcrumb";
import { LessonTitleBox } from "../TitleBox/LessonTitleBox";
import { AudioButton } from "../Buttons/AudioButton";
import { PrintButton } from "../Buttons/PrintButton";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { SkipToContent } from "../SkipToContent/SkipToContent";

interface SimpleLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  global: GlobalsDocumentData;
  locales: PrismicDocument[];
  isLessonPage?: boolean;
  contentWidth?: String;
  audioButton?: boolean;
  moduleTitle?: string;
  lessonTitle?: string;
  moduleUid?: string;
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({
  children,
  sidebar,
  global,
  locales,
  isLessonPage = false,
  contentWidth = "md:w-[70%]",
  audioButton = false,
  moduleTitle = "Unknown",
  lessonTitle,
  moduleUid, // Comes from lesson page
}) => {
  const { activeModule, isLoading } = useModuleFilter();

  // ModuleTitle comes from LessonPage, activeModule comes from Module Pages
  const title = isLessonPage
    ? moduleTitle
    : activeModule?.data.title || activeModule?.uid;

  return (
    <>
      <div className="flex flex-col top-0 z-50 sticky">
        <SkipToContent />
        {locales && <LanguageSwitcher locales={locales} global={global} />}
      </div>
      <Container>
        <div className="py-5 pb-24 flex flex-col gap-8">
          <header>
            <Breadcrumb
              moduleTitle={title}
              lessonTitle={lessonTitle}
              moduleUid={activeModule?.uid || moduleUid}
            />
          </header>
          <div className="flex flex-col md:flex-row gap-8">
            <aside className="sidebar flex-1 flex flex-col gap-8 print:hidden">
              <TitleBox
                title={isLessonPage ? "Lessons" : "Modules"}
                subtitle={isLessonPage ? lessonTitle : "Teacher Orientation"}
                image={global.site_logo}
              />
              {sidebar}
            </aside>
            <main
              id="main-content"
              className={`main-content ${contentWidth} rounded-[40px] overflow-hidden print:w-full bg-white`}
            >
              {(isLessonPage || !isLoading) && (
                // TODO: Add label to Prismic
                <LessonTitleBox
                  title={`${title}`}
                  progress={activeModule?.progressPercentage || 0}
                />
              )}
              {/* Print and Audio Button */}
              <div className="px-6 bg-white">
                {isLessonPage && (
                  <div className="bg-white flex flex-row gap-2 p-4">
                    {audioButton && <AudioButton />}
                    <PrintButton />
                  </div>
                )}
                {children}
              </div>
              {isLessonPage && <LessonButtons global={global} />}
            </main>
          </div>
        </div>
      </Container>
    </>
  );
};

export default SimpleLayout;
