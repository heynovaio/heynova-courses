"use client";
import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { Container, NumberedList, Section } from "@/components";

/**
 * Props for `NumberList`.
 */
export type NumberListProps = SliceComponentProps<Content.NumberListSlice>;

/**
 * Component for "NumberList" Slices.
 */
const NumberList: FC<NumberListProps> = ({ slice }) => {
  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      data-test-id="numbered-list-slice"

    >
      <Container>
        <NumberedList
          title={slice.primary.title}
          listItems={slice.primary.list_items}
        />
      </Container>
    </Section>
  );
};

export default NumberList;
