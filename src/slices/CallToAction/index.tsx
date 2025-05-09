import { Container, ContentBox, Section } from "@/components";
import { components } from "@/utils";
import { Content } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { JSX } from "react";

/**
 * Props for `CallToAction`.
 */
export type CallToActionProps = SliceComponentProps<Content.CallToActionSlice>;

/**
 * Component for "CallToAction" Slices.
 */
const CallToAction = ({ slice }: CallToActionProps): JSX.Element => {
  const centerText = slice.primary.text_alignment === true ? "text-center" : "";
  const CTAColor =
    slice.primary.background_color === "Light"
      ? "bg-white border-2 border-primary"
      : "bg-complementary";

  // Check if there are any buttons to display
  const hasButtons = slice.primary.button && slice.primary.button.length > 0;

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      backgroundColor={slice.primary.background_color}
    >
      <Container>
        <div
          className={`rounded-2xl w-full px-4 md:px-12 md:py-12 py-8 ${CTAColor} ${centerText}`}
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
              hasButtons
                ? [
                    <div
                      className={`flex gap-2 flex-wrap ${
                        centerText && "justify-center"
                      }`}
                      key="buttons"
                    >
                      {slice.primary.button.map(
                        (item, index) =>
                          item.text && (
                            <PrismicNextLink
                              key={index}
                              field={item}
                              className={`btn grow md:grow-0 ${
                                index === 0 ? "btn-secondary" : "btn-outline"
                              }`}
                            />
                          )
                      )}
                    </div>,
                  ]
                : undefined
            }
            width="wide"
            containerClassName={`${centerText} ${
              centerText ? "mx-auto" : ""
            } flex flex-col justify-center gap-7 print:w-full`}
          />
        </div>
      </Container>
    </Section>
  );
};

export default CallToAction;
