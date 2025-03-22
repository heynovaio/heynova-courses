"use client";
import { FC, useRef } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { Container, NumberedList, Section } from "@/components";

/**
 * Props for `TableOfContents`.
 */

export type TableOfContentsProps =
  SliceComponentProps<Content.TableOfContentsSlice> & {
    context: TableOfContentsContextProps;
  };

interface TableOfContentsContextProps {
  anchorIds: { id: string; label: string }[];
}

/**
 * Component for "TableOfContents" Slices.
 */
export const TableOfContents = ({
  slice,
  index,
  context,
}: TableOfContentsProps) => {
  const { anchorIds } = context;
  const navAnchorRef = useRef<HTMLDivElement>(null);
  const isAnchor = slice.variation === "default";

  console.log("Table of content slice: ", slice);
  console.log("Table of content context: ", anchorIds);
  return (
    <>
      {slice.variation === "default" ? (
        <section
          data-slice-type={slice.slice_type}
          data-slice-variation={slice.variation}
          data-test-id="table-of-contents-slice"
          ref={navAnchorRef}
          className="flex w-full print:py-0 print:my-0"
        >
          <Section styling="flex w-full">
            <Container containerClassName="flex w-full">
              <NumberedList
                title={"Lesson Content"}
                anchorIds={anchorIds}
                navAnchorRef={navAnchorRef}
                isAnchor={isAnchor}
              />
              <a
                id={slice.id}
                className="h-0 w-0 absolute transform translate-y-[-168px] "
              />
            </Container>
          </Section>
        </section>
      ) : (
        <a
          id={slice.id}
          className="h-0 w-0 absolute transform translate-y-[-240px]"
        />
      )}
    </>
  );
};

export default TableOfContents;
