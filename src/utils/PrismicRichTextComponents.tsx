import { InlineAudioPlayer, ResponsiveImage, VideoPlayer } from "@/components";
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
  listItem: ({ children }) => (
    <li className="[&>a]:underline [&>a]:border [&>a]:border-transparent [&>a:hover]:border-black [&>a:hover]:text-black [&>a:hover]:no-underline [&>a:hover]:bg-hover [&>a:hover]:rounded">
      {children}
    </li>
  ),
  oListItem: ({ children }) => (
    <li className="[&>a]:underline [&>a]:border [&>a]:border-transparent [&>a:hover]:border-black [&>a:hover]:text-black [&>a:hover]:no-underline [&>a:hover]:bg-hover [&>a:hover]:rounded">
      {children}
    </li>
  ),

  list: ({ children }) => <ul>{children}</ul>,
  oList: ({ children }) => <ol>{children}</ol>,

  paragraph: ({ children }) => <p className="mb-4 max-w-[70ch]">{children}</p>,

  image: ({ node }) => {
    const imageElement = (
      <ResponsiveImage containerClassName="w-auto contentImage" image={node} />
    );

    if (node.linkTo) {
      return (
        <FixedPrismicLink
          link={node.linkTo}
          className="flex flex-col justify-center items-center hover:outline hover:outline-primary rounded-2xl"
          target={"target" in node.linkTo ? node.linkTo.target : "_blank"}
          rel={
            "target" in node.linkTo && node.linkTo.target === "_blank"
              ? "noopener noreferrer"
              : "noopener noreferrer"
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

    let videoId = null;
    const url = new URL(embedUrl);

    if (provider === "YouTube") {
      if (url.hostname.includes("youtube.com") && url.pathname === "/watch") {
        videoId = url.searchParams.get("v");
      }
      if (url.hostname === "youtu.be") {
        videoId = url.pathname.slice(1);
      }
    }

    if (provider === "Vimeo") {
      videoId = url.pathname.includes("/video/")
        ? url.pathname.split("/video/")[1]
        : url.pathname.split("/")[1];
    }

    // Provide raw normalized embed URL
    if (provider === "YouTube" && videoId) {
      embedUrl = `https://www.youtube.com/embed/${videoId}`;
    }
    if (provider === "Vimeo" && videoId) {
      embedUrl = `https://player.vimeo.com/video/${videoId}`;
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
      <VideoPlayer
        embedUrl={embedUrl}
        provider={provider || ""}
        videoId={videoId || ""}
      />
    );
  },
};
