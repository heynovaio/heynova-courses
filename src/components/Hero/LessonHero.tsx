import { components } from "@/utils";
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

export const LessonHero = ({ page }: LessonHero) => {
  const imageLeft = page?.image_left ? "md:flex-row" : "md:flex-row-reverse";
  const imageExists = page?.image?.url;
  const buttonsExist =
    page?.button && Array.isArray(page.button) && page.button.length > 0;

  return (
    <Section data-testid="lesson-hero" className="py-4 w-full">
      <Container>
        <div
          className={`flex flex-col-reverse ${imageExists && `${imageLeft} md:gap-14 gap-10 items-center`}`}
        >
          <ContentBox
            title={page?.title || ""}
            content={
              page?.body && (
                <PrismicRichText field={page?.body} components={components} />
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
