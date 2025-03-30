"use client";
import React, { Fragment } from "react";
import { MenusDocumentDataSlicesSlice } from "../../../prismicio-types";
import { ImageField, asLink } from "@prismicio/client";
import { PrismicNextImage, PrismicNextLink } from "@prismicio/next";
import { SliceZone } from "@prismicio/react";
import { components } from "@/slices";
import {
  Popover,
  PopoverButton,
  Transition,
  PopoverPanel,
} from "@headlessui/react";
import { HiBars2 } from "react-icons/hi2";
import { Container } from "../Layout";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useLabels } from "@/providers/LabelProvider";
import { useLang } from "@/utils/getLang";
import { useProgress } from "@/hooks/useProgress";

interface HeaderProps {
  slices: MenusDocumentDataSlicesSlice[] | undefined;
  logo: ImageField | undefined;
}

export const Header = ({ slices, logo }: HeaderProps) => {
  const { lessonDoc } = useLessonProgress();

  const lang = useLang();
  const lessonLink = asLink(lessonDoc) || `${lang}/modules`;
  console.log("lessonDoc", lessonDoc);
  const { continue_orientation, start_orientation } = useLabels();
  const { progressData } = useProgress();

  let noProgressMade;

  if (!progressData) {
    noProgressMade = true;
  } else if (progressData.length === 0) {
    noProgressMade = true;
  } else {
    noProgressMade = progressData.every((item) => item.completed === false);
  }

  const CTAButtonText = noProgressMade
    ? start_orientation
    : continue_orientation;

  return (
    <header>
      <nav aria-label="Main Nav" className="flex bg-white py-2 md:pt-6">
        <Container containerClassName="flex flex-start justify-between items-center">
          <PrismicNextLink
            className="max-w-20 focus"
            aria-label="homepage link"
            prefetch={true}
            href={`/`}
          >
            <PrismicNextImage
              field={logo}
              className="rounded-2xl"
              fallbackAlt=""
            />
          </PrismicNextLink>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-2 z-50">
            <SliceZone slices={slices} components={components} />
            <PrismicNextLink
              href={lessonLink}
              hrefLang={lang}
              className="btn btn-primary"
            >
              {CTAButtonText || "Continue Orientation"}
            </PrismicNextLink>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Popover className="relative">
              <PopoverButton
                className="inline-flex justify-center w-full p-2 relative btn"
                aria-label="Main Menu"
              >
                <HiBars2
                  className="h-10 w-10"
                  aria-hidden="true"
                  color="black"
                />
              </PopoverButton>
              <Transition
                as={Fragment}
                enter="transition ease-out duration-200"
                enterFrom="transform opacity-0 translate-x-full"
                enterTo="transform opacity-100 translate-x-0"
                leave="transition ease-in duration-150"
                leaveFrom="transform opacity-100 translate-x-0"
                leaveTo="transform opacity-0 translate-x-full"
              >
                <PopoverPanel
                  anchor="bottom"
                  className="w-screen h-screen bg-white mt-0 pb-10 z-10"
                >
                  <div className="flex flex-col items-center gap-10 mt-10">
                    <SliceZone slices={slices} components={components} />
                    <PrismicNextLink
                      href={lessonLink}
                      hrefLang={lang}
                      className="btn btn-primary"
                    >
                      {CTAButtonText || "Continue Orientation"}
                    </PrismicNextLink>
                  </div>
                </PopoverPanel>
              </Transition>
            </Popover>
          </div>
        </Container>
      </nav>
    </header>
  );
};
