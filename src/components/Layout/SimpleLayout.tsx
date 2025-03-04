"use client";
import React from "react";
import { GlobalsDocument } from "../../../prismicio-types";
import { PrismicDocument } from "@prismicio/client";
import LanguageSwitcher from "./LanguageSwitcher";
import LessonButtons from "../LessonButtons/LessonButtons";

interface SimpleLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  global: GlobalsDocument;
  locales: PrismicDocument[];
  isLessonPage?: boolean;
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({
  children,
  sidebar,
  global,
  locales,
  isLessonPage = false,
}) => {
  return (
    <div className="simple-layout">
      <LanguageSwitcher locales={locales} />
      <header>bread/crumbs/lesson</header>
      <div className="flex">
        <aside className="sidebar">{sidebar}</aside>
        <main className="main-content bg-black">
          {children}
          {isLessonPage && <LessonButtons />}
        </main>
      </div>
    </div>
  );
};

export default SimpleLayout;
