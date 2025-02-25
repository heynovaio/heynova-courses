import React, { ReactNode } from "react";
import Link from "next/link";
import LanguageSwitcher from "./LanguageSwitcher";

interface LayoutProps {
  locales?: any;

  children: ReactNode;
}

export function Layout({ locales, children }: LayoutProps) {
  return (
    <>
      <Link
        href="#main-content"
        className="bg-purple text-white rounded p-2 text-center transition-transform duration-300 transform -translate-y-full -translate-x-1/2 fixed left-1/2 z-50 focus:translate-y-0"
        tabIndex={1}
      >
        Skip to Content
      </Link>
      <div className="flex flex-col relative">
        <LanguageSwitcher locales={locales} />
        <header>header</header>
        <main
          id="main-content"
          className="relative focus:outline-0"
          tabIndex={0}
        >
          {children}
        </main>

        <footer>footer</footer>
      </div>
    </>
  );
}
