import { InlineAudioPlayer, ResponsiveImage } from "@/components";
import { PrismicNextLink } from "@prismicio/next";
import { JSXMapSerializer } from "@prismicio/react";

export const components: JSXMapSerializer = {
  hyperlink: ({ node, children }) => {
    const url = node.data.url;
    const text = (node as any).text || "";

    console.log("Text: ", node);
    console.log("Chidlren: ", children);
    // Check if the URL ends with audio file extension
    const isAudioFile = url ? /\.(mp3|wav|ogg|m4a)$/i.test(url) : false;

    if (isAudioFile) {
      const fileExtension = url ? url.split(".").pop()?.toLowerCase() : "";

      const mimeTypes = {
        mp3: "audio/mpeg",
        wav: "audio/wav",
        ogg: "audio/ogg",
        m4a: "audio/mp4",
      };

      const mimeType =
        mimeTypes[fileExtension as keyof typeof mimeTypes] || "audio/mpeg";

      return (
        <InlineAudioPlayer
          key={url}
          src={url}
          mimeType={mimeType}
          text={text}
        />
      );
    }

    // Regular Link
    return (
      <PrismicNextLink field={node.data} className="underlined-link">
        {children}
      </PrismicNextLink>
    );
  },
  // ... keep your other serializers the same ...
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
    const imageElement = (
      <ResponsiveImage containerClassName="w-auto" image={node} />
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
