import { getButtonVariants } from "@/utils";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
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
  const IconOnly = slice.primary.link.variant === "Icon Only";

  const buttonClass = getButtonVariants(slice.primary.link.variant);

  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      data-test-id={slice.slice_type}
    >
      {/* Is a Button Variation */}
      {slice.variation === "singleLinkButtonIcon" && (
        <FixedPrismicLink
          link={slice.primary.link}
          className={`btn flex gap-2 justify-center items-center ${buttonClass}`}
          target={
            "target" in slice.primary.link
              ? slice.primary.link.target
              : undefined
          }
          rel={
            "target" in slice.primary.link &&
            slice.primary.link.target === "_blank"
              ? "noopener noreferrer"
              : undefined
          }
        >
          {slice.primary.icon && (
            <PrismicNextImage
              field={slice.primary.icon}
              className={IconOnly ? "w-5 h-5" : "w-3 h-3"}
              alt=""
            />
          )}
          {!IconOnly && <span>{slice.primary.link.text}</span>}
        </FixedPrismicLink>
      )}
      {/* Default Button */}
      {slice.variation === "default" && (
        <FixedPrismicLink
          link={slice.primary.link}
          className="btn"
          target={
            "target" in slice.primary.link
              ? slice.primary.link.target
              : undefined
          }
          rel={
            "target" in slice.primary.link &&
            slice.primary.link.target === "_blank"
              ? "noopener noreferrer"
              : undefined
          }
        >
          {slice.primary.link.text}
        </FixedPrismicLink>
      )}
    </section>
  );
};

export default SingleLink;
