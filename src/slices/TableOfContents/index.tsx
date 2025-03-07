"use client";
import { FC, useRef } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { Container, NumberedList, Section } from "@/components";
import { TableOfContentsSlice } from "../../../prismicio-types";
import LessonList from "@/components/LessonList";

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

  console.log("Table of contents slices: ", slice);

  const isAnchor = slice.variation === "tableOfContentsAnchor";

  console.log("Index", index);

  return (
    <>
      {slice.variation === "default" ? (
        <section
          data-slice-type={slice.slice_type}
          data-slice-variation={slice.variation}
          data-test-id="table-of-contents-slice"
          ref={navAnchorRef}
        >
          <Section>
            <Container>
              <NumberedList
                title={"Lesson Content"}
                anchorIds={anchorIds}
                navAnchorRef={navAnchorRef}
                isAnchor={true}
              />
              <a
                id={slice.id}
                className="h-0 w-0 absolute transform translate-y-[-168px]"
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
