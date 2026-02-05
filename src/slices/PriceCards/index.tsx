import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { Container, Section } from "@/components";
/**
 * Props for `PriceCards`.
 */
export type PriceCardsProps = SliceComponentProps<Content.PriceCardsSlice>;

/**
 * Component for "PriceCards" Slices.
 */
const PriceCards: FC<PriceCardsProps> = ({ slice }) => {
  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <Container>
        <div>test</div>
      </Container>
    </Section>
  );
};

export default PriceCards;
