import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

/**
 * Props for `DownloadsLink`.
 */
export type DownloadsLinkProps =
  SliceComponentProps<Content.DownloadsLinkSlice>;

/**
 * Component for "DownloadsLink" Slices.
 */
const DownloadsLink: FC<DownloadsLinkProps> = ({ slice }) => {
  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      Placeholder component for downloads_link (variation: {slice.variation})
      Slices
    </section>
  );
};

export default DownloadsLink;
