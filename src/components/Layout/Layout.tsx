"use client";
import React, { ReactNode, useEffect } from "react";
import Link from "next/link";
import LanguageSwitcher from "./LanguageSwitcher";
import {
  GlobalsDocumentData,
  MenusDocumentData,
  PageDocumentData,
  PageDocumentDataSlicesSlice,
} from "../../../prismicio-types";

import { DefaultHero } from "../Hero";
import { Header, Footer, SkipToContent } from "@/components";
import { LabelProvider } from "@/providers/LabelProvider";

interface LayoutProps {
  locales?: any;
  global: GlobalsDocumentData;
  menus?: MenusDocumentData;
  page?: PageDocumentData | undefined;
  children: ReactNode;
  isContactPage?: boolean;
}

export function Layout({
  locales,
  global,
  children,
  menus,
  page,
  isContactPage = false,
}: LayoutProps) {
  // Will have a different coloured page than SimpleLayout
  useEffect(() => {
    document.body.id = "general-layout";

    return () => {
      document.body.id = "";
    };
  }, []);

  return (
    <LabelProvider labels={global}>
      <div
        data-testid="header"
        id="general-layout"
        className={locales[0].lang === "iu" ? "lang-iu" : ""}
      >
        <SkipToContent />
        <div className="flex flex-col relative">
          <div className="flex flex-col top-0 z-50 sticky">
            {locales && <LanguageSwitcher locales={locales} global={global} />}
            <Header logo={global?.site_logo} slices={menus?.slices} />
          </div>
          <main
            id="main-content"
            className="relative focus:outline-0 pb-24"
            tabIndex={0}
          >
            <DefaultHero
              page={page}
              global={global}
              isContactPage={isContactPage}
            />
            {children}
          </main>

          <Footer global={global} slices={menus?.slices1} />
        </div>
      </div>
    </LabelProvider>
  );
}
