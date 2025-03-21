"use client";
import React from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { PrismicDocument } from "@prismicio/client";
import LanguageSwitcher from "./LanguageSwitcher";
import { Container } from "./Container";
import { TitleBox } from "../TitleBox/TitleBox";
import { Breadcrumb, BreadcrumbProps } from "../Breadcrumb";
import { SkipToContent } from "../SkipToContent/SkipToContent";

interface SimpleLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  global: GlobalsDocumentData;
  locales: PrismicDocument[];
  className?: String;
  title: string;
  subtitle: string;
  links: BreadcrumbProps["links"];
}

const SimpleLayout: React.FC<SimpleLayoutProps> = ({
  children,
  sidebar,
  global,
  locales,

  className = "md:w-[70%]",


  title,
  subtitle,
  links,
}) => {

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
              links={links}
            />
          </header>
          <div className="flex flex-col md:flex-row gap-8">
            <aside className="sidebar flex-1 flex flex-col gap-8 print:hidden">
              <TitleBox
                title={title}
                subtitle={subtitle}
                image={global.site_logo}
              />
              {sidebar}
            </aside>
            <main
              id="main-content"
              className={`main-content ${className} rounded-[40px] overflow-hidden print:w-full bg-white`}
            >
              {children}
            </main>
          </div>
        </div>
      </Container>
    </>
  );
};

export default SimpleLayout;
