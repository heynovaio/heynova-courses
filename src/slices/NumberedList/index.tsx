import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { Container, ContentBox, Section } from "@/components";
import { components } from "@/utils";

/**
 * Props for `NumberList`.
 */
export type NumberListProps = SliceComponentProps<Content.NumberListSlice>;

/**
 * Component for "NumberList" Slices.
 */
const NumberList: FC<NumberListProps> = ({ slice }) => {
  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <Container>
        <div className="rounded-2xl bg-light-blue px-6 py-4 md:py-10 md:px-20">
          <ContentBox
            title={slice.primary.title}
            width="standard"
            containerClassName="w-full md:w-1/2 flex gap-10"
          />
          <ol className="list-none p-0 flex flex-col gap-10">
            {slice.primary.list_items.map((item, index) => (
              <li key={index} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red flex items-center justify-center">
                  <span className="text-white font-semibold">{index + 1}</span>
                </div>
                <div className="items-center">
                  <PrismicRichText
                    field={item.list_item}
                    components={components}
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
};

export default NumberList;
