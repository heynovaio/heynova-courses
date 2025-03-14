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
import { Header, Footer } from "@/components";

interface LayoutProps {
  locales?: any;
  global?: GlobalsDocumentData;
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
    <div data-testid="header" id="general-layout">
      <Link
        href="#main-content"
        className="bg-secondary text-white rounded p-2 text-center transition-transform duration-300 transform -translate-y-full -translate-x-1/2 fixed left-1/2 z-50 focus:translate-y-0"
        tabIndex={1}
      >
        Skip to Content
      </Link>
      <div className="flex flex-col relative">
        <div className="flex flex-col top-0 z-50 sticky">
          {locales && <LanguageSwitcher locales={locales} global={global} />}
          <Header logo={global?.site_logo} slices={menus?.slices} />
        </div>
        <DefaultHero
          page={page}
          global={global}
          isContactPage={isContactPage}
        />
        <main
          id="main-content"
          className="relative focus:outline-0"
          tabIndex={0}
        >
          {children}
        </main>

        <Footer global={global} slices={menus?.slices1} />
      </div>
    </div>
  );
}
