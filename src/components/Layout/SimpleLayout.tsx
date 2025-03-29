"use client";
import React from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { PrismicDocument } from "@prismicio/client";
import LanguageSwitcher from "./LanguageSwitcher";
import { Container } from "./Container";
import { TitleBox } from "../TitleBox/TitleBox";
import { Breadcrumb, BreadcrumbProps } from "../Breadcrumb";
import { SkipToContent } from "../SkipToContent/SkipToContent";
import { LessonListPopover } from "../LessonList/LessonListPopover";
import { LabelProvider } from "@/providers/LabelProvider";

interface SimpleLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  global: GlobalsDocumentData;
  locales: PrismicDocument[];
  className?: String;
  title: string;
  links: BreadcrumbProps["links"];
  context?: {
    anchorIds: { id: string; label: string; lessonUid: string }[];
    lang: string;
  };
  isLessonPage?: boolean;
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({
  children,
  sidebar,
  global,
  locales,
  className = "md:w-[70%]",
  title,
  links,
  isLessonPage,
  context,
}) => {
  return (
    <LabelProvider labels={global}>
      <SkipToContent />
      <div className="flex-col top-0 z-50 sticky md:flex hidden">
        {locales && <LanguageSwitcher locales={locales} global={global} />}
      </div>
      <Container>
        <div className="py-5 pb-24 flex flex-col gap-8 print:gap-0">
          <header>
            <Breadcrumb links={links} />
          </header>
          <div className="flex flex-col md:flex-row gap-8">
            <aside className="sidebar flex-1 flex flex-col gap-8 print:m-0 print:p-0 print:gap-0">
              <TitleBox title={title} image={global.site_logo} />
              <div className="sticky top-10">{sidebar}</div>
            </aside>
            {isLessonPage && context && (
              <div className="block md:hidden">
                <LessonListPopover context={context} />
              </div>
            )}
            <main
              id="main-content"
              className={`main-content ${className} rounded-[40px] overflow-hidden print:w-full bg-white`}
            >
              {children}
            </main>
          </div>
        </div>
      </Container>
    </LabelProvider>
  );
};

export default SimpleLayout;
