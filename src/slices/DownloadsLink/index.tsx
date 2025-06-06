import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { Container, ContentBox, Section, DownloadButton } from "@/components";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
import { components } from "@/utils";
import { FaExternalLinkAlt } from "react-icons/fa";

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
        <ul>
          {slice.primary.pdf_upload.map(
            (item, index) =>
              item.text && (
                <li key={index}>
                  <FixedPrismicLink
                    link={item}
                    className="underlined-link flex flex-row justify-between items-center w-full"
                  >
                    <span className="flex-1 text-wrap">{item.text}</span>
                    <FaExternalLinkAlt className="h-5 w-5 flex-shrink-0" />
                  </FixedPrismicLink>
                </li>
              )
          )}
        </ul>
      </Container>
    </Section>
  );
};

export default DownloadsLink;
