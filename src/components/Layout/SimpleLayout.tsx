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
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({
  children,
  sidebar,
  global,
  locales,
  isLessonPage = false,
  contentWidth = "md:w-3/4",
  audioButton = false,
  moduleTitle = "Unknown",
}) => {
  const { activeModule, isLoading } = useModuleFilter();

  const title = isLessonPage ? moduleTitle : activeModule?.data.title;

  return (
    <>
      <div className="flex flex-col top-0 z-50 sticky">
        <SkipToContent />
        {locales && <LanguageSwitcher locales={locales} global={global} />}
        <Container>
          <div className="py-12 pb-24 flex flex-col gap-10">
            <header>
              <Breadcrumb />
            </header>
            <div className="flex flex-col md:flex-row gap-8">
              <aside className="sidebar flex-1 flex flex-col gap-8 print:hidden">
                <TitleBox
                  title="Title"
                  subtitle="Subtitle"
                  image={global.site_logo}
                />
                {sidebar}
              </aside>
              <main
                className={`main-content ${contentWidth} rounded-[40px] overflow-hidden print:w-full bg-white`}
              >
                {(isLessonPage || !isLoading) && (
                  // TODO: Add label to Prismic
                  <LessonTitleBox title={`Modules: ${title}`} progress={34} />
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
      </div>
    </>
  );
};

export default SimpleLayout;
