import { JSX } from "react";
import { Content } from "@prismicio/client";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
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

  const imageExists = slice.primary?.image?.url;
  const buttonsExist = slice.primary.button && slice.primary.button.length > 0;

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      backgroundColor={slice.primary.background_color}
    >
      <Container>
        <div
          className={`flex flex-col-reverse ${imageExists && `${imageLeft} md:gap-14 gap-10 items-center justify-center`}`}
        >
          <ContentBox
            title={slice.primary.title}
            content={
              <PrismicRichText
                field={slice.primary.body}
                components={components}
              />
            }
            buttons={
              buttonsExist
                ? [
                    <div
                      className="flex flex-wrap gap-2 sm:justify-start justify-center"
                      key="buttons"
                    >
                      {slice.primary.button.map(
                        (item, index) =>
                          item.text && (
                            <FixedPrismicLink
                              key={index}
                              link={item}
                              className={`btn ${
                                index === 0 ? "btn-primary" : "btn-outline"
                              }`}
                              target={
                                "target" in item ? item.target : undefined
                              }
                              rel={
                                "target" in item && item.target === "_blank"
                                  ? "noopener noreferrer"
                                  : undefined
                              }
                            >
                              {item.text}
                            </FixedPrismicLink>
                          )
                      )}
                    </div>,
                  ]
                : []
            }
            width="full"
            containerClassName={`${
              imageExists
                ? "w-full md:w-1/2 gap-5 text-center md:text-start items-center justify-center"
                : "w-full items-center justify-center"
            }
          `}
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
