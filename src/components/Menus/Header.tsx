import React from "react";
import { MenusDocumentDataSlicesSlice } from "../../../prismicio-types";
import { ImageField } from "@prismicio/client";
import { PrismicNextImage, PrismicNextLink } from "@prismicio/next";
import { SliceZone } from "@prismicio/react";
import { components } from "@/slices";

interface HeaderProps {
  slices: MenusDocumentDataSlicesSlice[] | undefined;
  logo: ImageField | undefined;
}

export const Header = ({ slices, logo }: HeaderProps) => {
  return (
    <header>
      <nav
        aria-label="Main Nav"
        className="flex bg-purple justify-between items-center px-5 lg:py-2 py-1"
      >
        <PrismicNextLink
          className="max-w-[230px] py-2"
          aria-label="homepage link"
          prefetch={true}
          href={`/`}
        >
          <PrismicNextImage field={logo} fallbackAlt="" className="pr-4" />
        </PrismicNextLink>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center xl:gap-10 gap-3 z-50">
          <SliceZone slices={slices} components={components} />
        </div>

        {/* TODO: Mobile Menu */}
      </nav>
    </header>
  );
};
