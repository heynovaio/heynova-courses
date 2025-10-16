"use client";
import { FC, useEffect, useState } from "react";
import { Content, RichTextField } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import { ContentBox } from "@/components";
import { components } from "@/utils";
import { useActiveAnchor } from "@/hooks/useActiveAnchor";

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
    if (!isAnchor) return;

    const handleScroll = () => {
      const currentScroll = window.scrollY;
      const navStartHeight = (navAnchorRef?.current?.offsetTop ?? 0) + OFFSET;

      if (currentScroll > navStartHeight) {
        if (!isSticky) setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAnchor, isSticky, navAnchorRef, OFFSET]);

  return (
    <div
      className={`rounded-2xl numTOC px-6 py-4 md:py-10 flex flex-col w-full ${isAnchor ? "bg-complementary" : "bg-hover border-secondary border"}`}
    >
      <ContentBox
        title={title}
        width="full"
        containerClassName="w-full flex gap-10 print:gap-0"
      />
      <ol className="numList list-none p-0 flex flex-col gap-5 print:gap-2">
        {isAnchor
          ? anchorIds.slice(1).map((item, index) => (
              <li key={index} className="w-full">
                <a
                  href={`#${item?.id}`}
                  style={{ scrollBehavior: "smooth" }}
                  className="p-2 md:p-4 font-body flex items-start gap-4 focus:focus-background "
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-highlight flex items-center justify-center">
                    <span className="text-white font-semibold no-underline">
                      {index + 1}
                    </span>
                  </div>
                  <div className="items-center underlined-link">
                    {item?.label}
                  </div>
                </a>
              </li>
            ))
          : listItems?.map((item, index) => (
              <li key={index} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-highlight flex items-center justify-center">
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
