import { JSX } from "react";
import type { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { Container, Section } from "@/components";
import { components } from "@/utils";

/**
 * Props for `RichText`.
 */
type RichTextProps = SliceComponentProps<Content.RichTextSlice>;

/**
 * Component for "RichText" Slices.
 */
const RichText = ({ slice }: RichTextProps): JSX.Element => {
  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="richtext w-full py-4"
    >
      <Container
        containerClassName={
          slice.primary.text_alignment
            ? "text-center max-w-standard mx-auto"
            : ""
        }
      >
        <PrismicRichText
          field={slice.primary.content}
          components={components}
        />
      </Container>
    </Section>
  );
};

export default RichText;
