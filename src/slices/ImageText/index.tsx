import { JSX } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { Container, Section } from "@/components";

/**
 * Props for `ImageText`.
 */
export type ImageTextProps = SliceComponentProps<Content.ImageTextSlice>;

/**
 * Component for "ImageText" Slices.
 */
const ImageText = ({ slice }: ImageTextProps): JSX.Element => {
  const imageLeft = slice.primary.image_orientation
    ? "md:flex-row"
    : "md:flex-row-reverse";

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      backgroundColor={slice.primary.background_color}
    >
      <Container>
        <div
          className={`flex items-center justify-end md:gap-20 gap-10 flex-col-reverse ${imageLeft}`}
        >
          <ContentBox
            tagline={slice.primary.tagline}
            title={slice.primary.title}
            content={
              <PrismicRichText
                field={slice.primary.paragraph}
                components={components}
              />
            }
            buttons={
              <div
                className="flex gap-2 sm:justify-start justify-center"
                key="buttons"
              >
                {slice.primary.button.map(
                  (unit, index) =>
                    unit.button_link && (
                      <PrismicNextLink
                        key={index}
                        field={unit.button_link}
                        className={`btn ${index === 0 ? "btn-primary" : "btn-secondary"}`}
                      >
                        {unit.button_link?.text}
                      </PrismicNextLink>
                    )
                )}
              </div>
            }
            width="standard"
            containerClassName="w-full md:w-1/2 gap-7"
          />
          <ResponsiveImage
            image={slice.primary.image}
            containerClassName="w-full md:w-1/2 flex justify-center rounded-[10px] overflow-hidden drop-shadow-primary-shadow"
          />
        </div>
      </Container>
    </Section>
  );
};

export default ImageText;
