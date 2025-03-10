import { JSX } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { Container, ContentBox, ResponsiveImage, Section } from "@/components";
import { components } from "@/utils";

/**
 * Props for `ImageText`.
 */
export type ImageTextProps = SliceComponentProps<Content.ImageTextSlice>;

/**
 * Component for "ImageText" Slices.
 */
const ImageText = ({ slice }: ImageTextProps): JSX.Element => {
  const imageLeft = slice.primary.image_left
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
          className={`flex items-center justify-end md:gap-14 gap-10 flex-col-reverse ${imageLeft}`}
        >
          <ContentBox
            title={slice.primary.title}
            content={
              <PrismicRichText
                field={slice.primary.body}
                components={components}
              />
            }
            buttons={[
              <div
                className="flex flex-wrap gap-2 sm:justify-start justify-center"
                key="buttons"
              >
                {slice.primary.button.map(
                  (item, index) =>
                    item.text && (
                      <PrismicNextLink
                        key={index}
                        field={item}
                        className={`btn ${index === 0 ? "btn-primary" : "btn-outline"}`}
                      >
                        {item.text}
                      </PrismicNextLink>
                    )
                )}
              </div>
            ]}
            width="standard"
            containerClassName="w-full md:w-1/2 gap-7"
          />
          <ResponsiveImage
            image={slice.primary.image}
            containerClassName="max-h-[700px] w-full md:w-1/2 flex justify-center object-fill rounded-[10px] overflow-hidden drop-shadow-primary-shadow"
          />
        </div>
      </Container>
    </Section>
  );
};

export default ImageText;
