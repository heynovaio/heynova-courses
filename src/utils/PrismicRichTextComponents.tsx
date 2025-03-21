import { ResponsiveImage } from "@/components";
import { PrismicNextLink } from "@prismicio/next";
import { JSXMapSerializer } from "@prismicio/react";

export const components: JSXMapSerializer = {
  hyperlink: ({ node, children }) => {
    return (
      <PrismicNextLink field={node.data} className="underlined-link">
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
  // Image returns an Image or a linked Image
  image: ({ node }) => {
    const imageElement = (
      <ResponsiveImage
        containerClassName="max-w-[500px] mx-auto"
        image={node}
      />
    );

    if (node.linkTo) {
      return (
        <PrismicNextLink
          field={node.linkTo}
          className="flex flex-col justify-center items-center hover:outline hover:outline-primary rounded-2xl"
        >
          {imageElement}
        </PrismicNextLink>
      );
    }

    return imageElement;
  },
};
