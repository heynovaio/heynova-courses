import { Container, ContentBox, Section } from "@/components";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { JSX } from "react";
import { VerticalAccordion } from "@/components";

/**
 * Props for `Accordion`.
 */
export type AccordionProps = SliceComponentProps<Content.AccordionSlice>;

/**
 * Component for "Accordion" Slices.
 */
const Accordion = ({ slice }: AccordionProps): JSX.Element => {
  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      backgroundColor={slice.primary.background_color}
    >
      <Container containerClassName="flex flex-col">
        <ContentBox
          title={slice.primary.title}
          content={<PrismicRichText field={slice.primary.body} />}
          width="standard"
          containerClassName="w-full md:w-1/2 gap-2 mb-10"
        />
        {slice.primary.accordion_group.map((accordion, index) => (
          <VerticalAccordion
            key={index}
            title={accordion.title}
            content={accordion.body}
          />
        ))}
      </Container>
    </Section>
  );
};

export default Accordion;
