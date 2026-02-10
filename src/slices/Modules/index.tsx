import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { Container, Section } from "@/components";

/**
 * Props for `Modules`.
 */
export type ModulesProps = SliceComponentProps<Content.ModulesSlice>;

/**
 * Component for "Modules" Slices.
 */
const Modules: FC<ModulesProps> = ({ slice }) => {
  // TODO: Will need to pull the actual modules once those are all in prismic i just put these in temp to get the layout going
  const modules = [
    { id: 1, title: "Module 1" },
    { id: 2, title: "Module 2" },
    { id: 3, title: "Module 3" },
    { id: 4, title: "Module 4" },
    { id: 5, title: "Module 5" },
    { id: 6, title: "Module 6" },
    { id: 7, title: "Module 7" },
    { id: 8, title: "Module 8" },
    { id: 9, title: "Module 9" },
    { id: 10, title: "Module 10" },
  ];

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <Container>
        <PrismicRichText field={slice.primary.title} />
        <PrismicRichText field={slice.primary.body} />
        <div className="grid md:grid-cols-2 gap-16 mt-8">
          {modules.map((module, index) => (
            <div
              key={module.id}
              className={`
              p-10 border border-black rounded-lg
              ${index % 2 === 1 ? "md:translate-y-[3rem]" : ""}
              `}
            >
              {module.title}
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
};

export default Modules;
