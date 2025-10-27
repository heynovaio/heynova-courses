import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { Container, ContentBox, Section, DownloadButton } from "@/components";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
import { components } from "@/utils";
import { FaExternalLinkAlt } from "react-icons/fa";
import { isFilled } from "@prismicio/helpers";

/**
 * Props for `DownloadsLink`.
 */
export type DownloadsLinkProps =
  SliceComponentProps<Content.DownloadsLinkSlice>;

/**
 * Component for "DownloadsLink" Slices.
 */
const DownloadsLink: FC<DownloadsLinkProps> = ({ slice }) => {
  if (slice.variation === "downloadButtons") {
    return (
      <Section
        data-slice-type={slice.slice_type}
        data-slice-variation={slice.variation}
        className="py-1 w-full"
      >
        <Container>
          <ContentBox
            title={slice.primary.title}
            content={
              <PrismicRichText
                field={slice.primary.body}
                components={components}
              />
            }
            width="full"
            containerClassName="w-full items-center justify-center"
          />
          <div className="flex flex-wrap gap-4 py-4">
            {slice.primary.pdf_upload.map(
              (item, index) =>
                item.text && (
                  <DownloadButton
                    key={index}
                    field={item}
                    className="flex flex-row justify-between items-center"
                  >
                    <span className="flex-1 text-wrap">{item.text}</span>
                  </DownloadButton>
                )
            )}
          </div>
        </Container>{" "}
      </Section>
    );
  }

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="downloadsLinks w-full"
    >
      <Container>
        <ContentBox
          title={slice.primary.title}
          content={
            <PrismicRichText
              field={slice.primary.body}
              components={components}
            />
          }
          width="full"
          containerClassName="w-full items-center justify-center"
        />
        <ul className="relative">
          {slice.primary.pdf_upload?.map((item, index) => {
            if (!item?.text) return null;

            // Treat as a link only if the link field is filled AND not "Any"
            const showAsLink = isFilled.link(item);

            return (
              <li key={index} className="w-full list-none">
                {showAsLink ? (
                  <FixedPrismicLink
                    link={item}
                    className="flex flex-row flex-start gap-4"
                    target={
                      hasTarget(item) && item.target ? item.target : "_blank"
                    }
                    rel={"noopener noreferrer"}
                  >
                    <FaExternalLinkAlt className="h-4 w-4 flex-shrink-0 absolute mt-2 left-0" />
                    <span className="underlined-link text-wrap">{item.text}</span>
                  </FixedPrismicLink>
                ) : (
                  <span className="flex flex-row justify-between items-center w-full">
                    <span className="flex-1 text-wrap">{item.text}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
};

function hasTarget(x: unknown): x is { target?: string } {
  return !!x && typeof x === "object" && "target" in (x as any);
}

export default DownloadsLink;
