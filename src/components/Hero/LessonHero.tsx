import { components } from "@/utils";
import { RTEmbedNode } from "@prismicio/client";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
import { PrismicRichText } from "@prismicio/react";
import React from "react";
import { ContentBox } from "../ContentBox/ContentBox";
import { Section, Container } from "../Layout";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";
import {
  LessonPageDocumentData,
  LessonQuizPageDocumentData,
  LessonFeedbackPageDocumentData,
} from "../../../prismicio-types";

interface LessonHero {
  page:
    | LessonPageDocumentData
    | LessonQuizPageDocumentData
    | LessonFeedbackPageDocumentData
    | undefined;
}

const lessonHeroComponents = {
  ...components,
  embed: ({ node }: { node: RTEmbedNode }) => {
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

export const LessonHero = ({ page }: LessonHero) => {
  const imageLeft = page?.image_left ? "md:flex-row" : "md:flex-row-reverse";
  const imageExists = page?.image?.url;
  const buttonsExist =
    page?.button && Array.isArray(page.button) && page.button.length > 0;

  return (
    <Section data-testid="lesson-hero">
      <Container>
        <div
          className={`flex flex-col-reverse ${imageExists && `${imageLeft} md:gap-14 gap-10 items-center`}`}
        >
          <ContentBox
            title={page?.title || ""}
            content={
              page?.body && (
                <PrismicRichText
                  field={page?.body}
                  components={lessonHeroComponents}
                />
              )
            }
            buttons={
              buttonsExist
                ? [
                    <div
                      className="flex flex-wrap gap-2 sm:justify-start justify-center"
                      key="buttons"
                    >
                      {page.button.map(
                        (item, index) =>
                          item.text && (
                            <FixedPrismicLink
                              key={index}
                              link={item}
                              className={`btn ${index === 0 ? "btn-primary" : "btn-outline"}`}
                              target={
                                item.link_type === "Web"
                                  ? item.target
                                  : undefined
                              }
                              rel={
                                item.link_type === "Web" &&
                                item.target === "_blank"
                                  ? "noopener noreferrer"
                                  : undefined
                              }
                            >
                              {item.text}
                            </FixedPrismicLink>
                          )
                      )}
                    </div>,
                  ]
                : []
            }
            width="full"
            containerClassName={`${
              imageExists
                ? "w-full md:w-1/2 gap-7 text-center md:text-start items-center justify-center"
                : "w-full"
            }`}
          />
          {imageExists && (
            <ResponsiveImage
              image={page?.image}
              imageHeightClassName="rounded-full aspect-square"
              containerClassName="max-h-[450px] max-w-[450px] flex justify-center aspect-square"
            />
          )}
        </div>
      </Container>
    </Section>
  );
};
