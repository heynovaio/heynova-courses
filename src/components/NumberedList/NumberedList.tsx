"use client";
import { FC, useEffect, useState } from "react";
import { Content, RichTextField } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import { ContentBox } from "@/components";
import { components } from "@/utils";

interface NumberListProps {
  title: string | RichTextField;
  listItems?: Content.NumberListSlice["primary"]["list_items"];
  isAnchor?: boolean;
  anchorIds?: { id: string; label: string }[];
  navAnchorRef?: React.RefObject<HTMLDivElement | null>;
}

export const NumberedList: FC<NumberListProps> = ({
  title,
  listItems,
  isAnchor,
  anchorIds = [],
  navAnchorRef,
}) => {
  const [isSticky, setIsSticky] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const OFFSET = 168;

  useEffect(() => {
    if (!isAnchor) return; // Early return if no anchor

    const handleScroll = () => {
      const currentScroll = window.scrollY;
      const navStartHeight = (navAnchorRef?.current?.offsetTop ?? 0) + OFFSET;

      if (currentScroll > navStartHeight) {
        if (!isSticky) setIsSticky(true);
        anchorIds?.forEach((anchor) => {
          const section = document.getElementById(anchor.id);
          if (section !== null) {
            const sectionTop = section.offsetTop - OFFSET;
            if (currentScroll >= sectionTop) {
              setActiveSection(anchor.id);
            }
          }
        });
      } else {
        setIsSticky(false);
        setActiveSection(null);
      }
    };

    // Attach the scroll event listener
    window.addEventListener("scroll", handleScroll);

    // Cleanup the event listener on component unmount
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isAnchor, isSticky, anchorIds, navAnchorRef, OFFSET]);

  return (
    <div className="rounded-2xl bg-light-blue px-6 py-4 md:py-10 md:px-20">
      <ContentBox
        title={title}
        width="standard"
        containerClassName="w-full md:w-1/2 flex gap-10"
      />
      <ol className="list-none p-0 flex flex-col gap-10">
        {isAnchor
          ? anchorIds.slice(1).map((item, index) => ( // Has to start at index 1 instead of 0 because of the default slice
              <li key={index}>
                <a
                  href={`#${item?.id}`}
                  style={{ scrollBehavior: "smooth" }}
                  className={`p-2 md:p-4 font-body flex items-start gap-4 ${
                    activeSection === item?.id ? "font-bold" : ""
                  }`}
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {index + 1}
                    </span>
                  </div>
                  <div className="items-center">{item?.label}</div>
                </a>
              </li>
            ))
          : listItems?.map((item, index) => (
              <li key={index} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red flex items-center justify-center">
                  <span className="text-white font-semibold">{index + 1}</span>
                </div>
                <div className="items-center">
                  <PrismicRichText
                    field={item.list_item}
                    components={components}
                  />
                </div>
              </li>
            ))}
      </ol>
    </div>
  );
};
