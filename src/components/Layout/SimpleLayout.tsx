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

interface SimpleLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  global: GlobalsDocumentData;
  locales: PrismicDocument[];
  isLessonPage?: boolean;
  contentWidth?: String;
  audioButton?: boolean;
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({
  children,
  sidebar,
  global,
  locales,
  isLessonPage = false,
  contentWidth = "md:w-3/4",
  audioButton = false,
}) => {
  return (
    <>
      <div className="flex flex-col top-0 z-50 sticky">
        {locales && <LanguageSwitcher locales={locales} global={global} />}
=======
    <Container>
      <div className="simple-layout">
        <LanguageSwitcher locales={locales} global={global} />
        <header>bread/crumbs/lesson</header>
        <div className="flex flex-col md:flex-row gap-8">
          <aside className="sidebar flex-1 flex flex-col gap-8">
            <TitleBox
              title="Title"
              subtitle="Subtitle"
              image={global.site_logo}
            />
            {sidebar}
          </aside>
          <main
            className={`main-content bg-black ${contentWidth} print:w-full`}
          >
            {children}
            {isLessonPage && <LessonButtons global={global}/>}
          </main>
        </div>
>>>>>>> 6af7596 (Hiding elements from print)
      </div>
      <Container>
        <div className="simple-layout ">
          <header>
            <Breadcrumb />
          </header>
          <div className="flex flex-col md:flex-row gap-8">
            <aside className="sidebar flex-1 flex flex-col gap-8">
              <TitleBox
                title="Title"
                subtitle="Subtitle"
                image={global.site_logo}
              />
              {sidebar}
            </aside>
            <main
              className={`main-content bg-black ${contentWidth} rounded-[40px] overflow-hidden`}
            >
              <LessonTitleBox title="Modules" progress={34} />
              {isLessonPage && (
                <div className="bg-white flex flex-row gap-2 p-4">
                  {audioButton && <AudioButton />}
                  <PrintButton />
                </div>
              )}
              {children}
              {isLessonPage && <LessonButtons global={global} />}
            </main>
          </div>
        </div>
      </Container>
    </>
  );
};

export default SimpleLayout;
