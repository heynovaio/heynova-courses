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
                className={`main-content ${contentWidth} rounded-[40px] overflow-hidden print:w-full bg-black`}
              >
                <LessonTitleBox title="Modules" progress={34} />
                <div className="px-6 bg-white">
                  {isLessonPage && (
                    <div className="bg-white flex flex-row gap-2 p-4">
                      {audioButton && <AudioButton />}
                      <PrintButton />
                    </div>
                  )}
                  {children}
                </div>

                <div className="px-10 py-7">
                  {isLessonPage && <LessonButtons global={global} />}
                </div>
              </main>
            </div>
          </div>
        </Container>
      </div>
    </>
  );
};

export default SimpleLayout;
