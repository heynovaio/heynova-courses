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
      : "bg-light-blue";
  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      backgroundColor={slice.primary.background_color}
    >
      <Container>
        <div className={`rounded-2xl  py-10 px-4 ${CTAColor} ${centerText}`}>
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
                className={`flex gap-2 flex-wrap ${centerText && "justify-center"}`}
                key="buttons"
              >
                {slice.primary.button.map(
                  (item, index) =>
                    item.text && (
                      <PrismicNextLink
                        key={index}
                        field={item}
                        className={`btn grow md:grow-0 ${index === 0 ? "btn-secondary" : "btn-outline"}`}
                      />
                    )
                )}
              </div>,
            ]}
            width="wide"
            containerClassName={`${centerText} flex flex-col justify-center gap-7 sm:w-2/3 mx-auto md:py-12 print:w-full`}
          />
        </div>
      </Container>
    </Section>
  );
};

export default CallToAction;
