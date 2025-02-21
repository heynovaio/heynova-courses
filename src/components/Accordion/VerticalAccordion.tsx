"use client";
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { RichTextField, KeyTextField } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import { ReactNode } from "react";
import { FaPlus } from "react-icons/fa";

interface VerticalAccordionProps {
  title: string | KeyTextField | RichTextField;
  content: RichTextField;
  button?: ReactNode;
}

export const VerticalAccordion: React.FC<VerticalAccordionProps> = ({
  title,
  content,
  button,
}) => {
  return (
    <div className="border-secondary bg-white border-2 mb-2 rounded-2xl">
      <Disclosure>
        {({ open }) => (
          <div>
            <DisclosureButton className="flex flex-row justify-between w-full items-center px-5 py-4 md:px-14 md:py-9 focus rounded-2xl">
              <div className="flex items-center text-left gap-4">
                <div className="text-lg text-left">
                  {typeof title === "string" ? (
                    title
                  ) : (
                    <PrismicRichText field={title} />
                  )}
                </div>
              </div>
              <span
                className={`text transform transition-transform ${open ? "" : "rotate-180"}`}
              >
                <FaPlus className="h-4 w-4 text-secondary" />
              </span>
            </DisclosureButton>
            <DisclosurePanel
              transition
              unmount={false}
              className={`px-5 py-4 md:px-14 md:pb-9 transition duration-200 ease-out data-[closed]:-translate-y-6 data-[closed]:opacity-0`}
            >
              <PrismicRichText field={content} />
              {button && <div className="my-4">{button}</div>}
            </DisclosurePanel>
          </div>
        )}
      </Disclosure>
    </div>
  );
};
