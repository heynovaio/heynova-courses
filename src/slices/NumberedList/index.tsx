import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

/**
 * Props for `NumberList`.
 */
export type NumberListProps = SliceComponentProps<Content.NumberListSlice>;

/**
 * Component for "NumberList" Slices.
 */
const NumberList: FC<NumberListProps> = ({ slice }) => {
  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      Placeholder component for number_list (variation: {slice.variation})
      Slices
    </section>
  );
};

export default NumberList;
