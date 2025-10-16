import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { ContentGrid } from "@/components/ContentListing/ContentGrid";
import { ContentCarousel } from "@/components/ContentListing/ContentCarousel";
import { RichTextField, ImageField } from "@prismicio/client";
import { Section, Container } from "@/components";

/**
 * Props for `ContentListing`.
 */
export type ContentListingProps =
  SliceComponentProps<Content.ContentListingSlice>;

/**
 * Component for "ContentListing" Slices.
 */
const ContentListing: FC<ContentListingProps> = ({ slice }) => {
  const isGrid = slice.variation === "default";
  const numColumns = isGrid ? slice.primary.number_of_columns : undefined;

  const cards = (slice.primary.cards || []).map((card) => ({
    title: card.title as RichTextField,
    body: card.body as RichTextField,
    image: card.image as ImageField,
    button: Array.isArray(card.button) ? card.button[0] : card.button,
    image_style: card.image_style || false,
  }));

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <Container>
        {isGrid ? (
          <ContentGrid
            cards={cards}
            numCols={numColumns}
            title={slice.primary.heading}
            body={slice.primary.text}
          />
        ) : (
          <ContentCarousel
            cards={cards}
            title={slice.primary.heading}
            body={slice.primary.text}
            numCols={slice.primary.number_of_columns as any}
          />
        )}
      </Container>
    </Section>
  );
};

export default ContentListing;
