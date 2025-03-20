import { ResponsiveImage } from "@/components";
import { PrismicNextLink } from "@prismicio/next";
import { JSXMapSerializer, PrismicImage } from "@prismicio/react";

export const components: JSXMapSerializer = {
  hyperlink: ({ node, children }) => {
    return (
      <PrismicNextLink
        field={node.data}
        className="underline underline-offset-4 hover:text-focus"
      >
        {children}
      </PrismicNextLink>
    );
  },
  label: ({ node, children }) => {
    if (node.data.label === "codespan") {
      return <code>{children}</code>;
    }
  },
  listItem: ({ children }) => <li>{children}</li>,
  oListItem: ({ children }) => <li>{children}</li>,
  list: ({ children }) => <ul>{children}</ul>,
  oList: ({ children }) => <ol>{children}</ol>,
  image: ({ node }) => {
    return (
      <ResponsiveImage containerClassName="max-w-[500px] mx-auto" image={node} />
    );
  },
};
