"use client";
import React from "react";
import { GlobalsDocument } from "../../../prismicio-types";
import { PrismicDocument } from "@prismicio/client";
import LanguageSwitcher from "./LanguageSwitcher";
import LessonButtons from "../Buttons/LessonButtons";
import { Container } from "./Container";
import { TitleBox } from "../TitleBox/TitleBox";
import { Breadcrumb } from "../Breadcrumb";

interface SimpleLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  global: GlobalsDocument;
  locales: PrismicDocument[];
  isLessonPage?: boolean;
  contentWidth?: String;
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({
  children,
  sidebar,
  global,
  locales,
  isLessonPage = false,
  contentWidth = "w-3/4",
}) => {
  return (
    <>
      <div className="flex flex-col top-0 z-50 sticky">
        {locales && <LanguageSwitcher locales={locales} />}
      </div>
      <Container>
        <div className="simple-layout">
          <header>
          <Breadcrumb />
        </header>
          <div className="flex flex-col md:flex-row gap-8">
            <aside className="sidebar flex-1 flex flex-col gap-8">
            <TitleBox
              title="Title"
              subtitle="Subtitle"
              image={global.data.site_logo}
            />
            {sidebar}
          </aside>
            <main className={`main-content bg-black ${contentWidth}`}>
              {children}
              {isLessonPage && <LessonButtons />}
            </main>
          </div>
        </div>
      </Container>
    </>
  );
};

export default SimpleLayout;
