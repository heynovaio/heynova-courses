import React from "react";
import { GlobalsDocument } from "../../../prismicio-types";
import { PrismicDocument } from "@prismicio/client";
import LanguageSwitcher from "./LanguageSwitcher";

interface SimpleLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  global: GlobalsDocument;
  locales: PrismicDocument[];
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({
  children,
  sidebar,
  global,
  locales,
}) => {
  return (
    <div className="simple-layout">
      <LanguageSwitcher locales={locales} currentLang={'en-ca'} />
      <header>bread/crumbs/lesson</header>
      <div className="flex">
        <aside className="sidebar">{sidebar}</aside>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
};

export default SimpleLayout;
