"use client";
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { ResponsiveImage } from "@/components";
import { RichTextField, KeyTextField, ImageField } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import { ReactNode } from "react";
import { FaPlus, FaMinus } from "react-icons/fa";
import { components } from "@/utils";

interface VerticalAccordionProps {
  title: string | KeyTextField | RichTextField;
  content: RichTextField;
  image?: ImageField;
  button?: ReactNode;
  boldTitle?: boolean;
}

export const VerticalAccordion: React.FC<VerticalAccordionProps> = ({
  title,
  content,
  image,
  button,
  boldTitle = true,
}) => {
  const hasContent = content && content.length > 0;

  if (!hasContent) {
    return (
      <div className="border-secondary bg-white border-2 mb-2 rounded-2xl ">
        <div className="flex flex-row justify-between w-full items-center px-5 py-4 md:px-14 md:py-9">
          <div className="flex items-center text-left gap-4">
            {image && <ResponsiveImage image={image} />}
            <div
              className={`text-lg text-left ${
                boldTitle ? "font-bold" : "font-normal"
              }`}
            >
              {typeof title === "string" ? (
                title
              ) : (
                <PrismicRichText field={title} />
              )}
            </div>
          </div>
        </div>

        {button && <div className="px-5 pb-4 md:px-14 md:pb-9">{button}</div>}
      </div>
    );
  }

  return (
    <div className="border-secondary bg-white border-2 mb-2 rounded-2xl accordionLink">
      <Disclosure>
        {({ open }) => (
          <div>
            <DisclosureButton
              className="
                flex flex-row justify-between w-full items-center 
                px-5 py-4 md:px-14 md:py-9
                data-[open]:py-2 data-[open]:md:py-6
              "
            >
              <div className="flex items-center text-left gap-4">
                {image && <ResponsiveImage image={image} />}
                <div
                  className={`text-lg text-left accordion-header ${
                    boldTitle ? "font-bold" : "font-normal"
                  }`}
                >
                  {typeof title === "string" ? (
                    title
                  ) : (
                    <PrismicRichText field={title} />
                  )}
                </div>
              </div>
              <span className="transition-transform">
                {open ? (
                  <FaMinus className="h-4 w-4 text-secondary" />
                ) : (
                  <FaPlus className="h-4 w-4 text-secondary" />
                )}
              </span>
            </DisclosureButton>

            <DisclosurePanel
              transition
              unmount={false}
              className="px-5 pb-4 md:px-14 md:pb-9 transition duration-200 ease-out data-[closed]:-translate-y-6 data-[closed]:opacity-0"
            >
              <div className="mt-3 md:mt-4">
                <PrismicRichText field={content} components={components} />
              </div>

              {button && <div className="my-4">{button}</div>}
            </DisclosurePanel>
          </div>
        )}
      </Disclosure>
    </div>
  );
};
