import { InlineAudioPlayer, ResponsiveImage } from "@/components";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
import { JSXMapSerializer } from "@prismicio/react";

export const components: JSXMapSerializer = {
  hyperlink: ({ node, children }) => {
    const url = node.data.url;
    const text = (node as any).text || "";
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
      <FixedPrismicLink
        link={node.data}
        className="underlined-link"
        target={"target" in node.data ? node.data.target : undefined}
        rel={
          "target" in node.data && node.data.target === "_blank"
            ? "noopener noreferrer"
            : undefined
        }
      >
        {children}
      </FixedPrismicLink>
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
        <FixedPrismicLink
          link={node.linkTo}
          className="flex flex-col justify-center items-center hover:outline hover:outline-primary rounded-2xl"
          target={"target" in node.linkTo ? node.linkTo.target : undefined}
          rel={
            "target" in node.linkTo && node.linkTo.target === "_blank"
              ? "noopener noreferrer"
              : undefined
          }
        >
          {imageElement}
        </FixedPrismicLink>
      );
    }

    return imageElement;
  },

  embed: ({ node }) => {
    let embedUrl = node.oembed.embed_url;
    const provider = node.oembed.provider_name;

    // Normalize YouTube
    if (provider === "YouTube") {
      const url = new URL(embedUrl);
      if (url.hostname.includes("youtube.com") && url.pathname === "/watch") {
        const videoId = url.searchParams.get("v");
        if (videoId) embedUrl = `https://www.youtube.com/embed/${videoId}`;
      }
      if (url.hostname === "youtu.be") {
        const videoId = url.pathname.slice(1);
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
      }
    }

    // Normalize Vimeo
    if (provider === "Vimeo") {
      const url = new URL(embedUrl);
      const videoId = url.pathname.includes("/video/")
        ? url.pathname.split("/video/")[1]
        : url.pathname.split("/")[1];
      if (videoId) embedUrl = `https://player.vimeo.com/video/${videoId}`;
    }
    return (
      <div className="flex flex-col gap-7 items-center contentBox max-w-wide w-full w-full max-w-6xl mx-auto pt-0 mb-[3rem]">
        <div className="aspect-video relative w-full">
          <iframe
            src={embedUrl}
            className="absolute top-0 left-0 w-full h-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            title={node.oembed.title || "Embedded video"}
          />
        </div>
      </div>
    );
  },
};
