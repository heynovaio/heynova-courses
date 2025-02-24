import React from "react";
import { GlobalsDocument } from "../../../prismicio-types";
import { PrismicDocument } from "@prismicio/client";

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
  console.log("global", global, locales);
  return (
    <div className="simple-layout">
      <header>bread/crumbs/lesson</header>
      <div>
        <aside className="sidebar">{sidebar}</aside>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
};

export default SimpleLayout;
