import { Content } from "@prismicio/client";
import { PrismicNextImage, PrismicNextLink } from "@prismicio/next";
import { SliceComponentProps } from "@prismicio/react";
import { JSX } from "react";

/**
 * Props for `SingleLink`.
 */
export type SingleLinkProps = SliceComponentProps<Content.SingleLinkSlice>;

/**
 * Component for "SingleLink" Slices.
 */
const SingleLink = ({ slice }: SingleLinkProps): JSX.Element => {
  console.log("Single Link: ", slice);
  console.log("Single link with buttons ", slice.primary.link.variant);
  const IconOnly = slice.primary.link.variant === "Icon Only";

  function getButtonVariants(variant: string | undefined): string {
    switch (variant) {
      case "Primary":
        return "btn-primary";
      case "Secondary":
        return "btn-secondary";
      case "Underline":
        return "underline underline-offset-4 link";
      case "Icon Only":
      default:
        return "";
    }
  }

  const buttonClass = getButtonVariants(slice.primary.link.variant);

  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      data-test-id={slice.slice_type}
    >
      {/* Is a Button Variation */}
      {slice.variation === "singleLinkButtonIcon" && (
        <PrismicNextLink
          field={slice.primary.link}
          className={`btn flex gap-2 justify-center items-center ${buttonClass}`}
        >
          {slice.primary.icon && (
            <PrismicNextImage
              field={slice.primary.icon}
              className={IconOnly ? "w-5 h-5" : "w-3 h-3"}
              alt=""
            />
          )}
          {!IconOnly && <span>{slice.primary.link.text}</span>}
        </PrismicNextLink>
      )}
      {/* Default Button */}
      {slice.variation === "default" && (
        <PrismicNextLink field={slice.primary.link} className="btn">
          {slice.primary.link.text}
        </PrismicNextLink>
      )}
    </section>
  );
};

export default SingleLink;
