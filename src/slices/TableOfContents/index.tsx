import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

/**
 * Props for `TableOfContents`.
 */
export type TableOfContentsProps =
  SliceComponentProps<Content.TableOfContentsSlice>;

/**
 * Component for "TableOfContents" Slices.
 */
const TableOfContents: FC<TableOfContentsProps> = ({ slice }) => {
  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      Placeholder component for table_of_contents (variation: {slice.variation})
      Slices
    </section>
  );
};

export default TableOfContents;
