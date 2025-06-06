import { components } from "@/utils";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
import { PrismicRichText } from "@prismicio/react";
import React from "react";
import { ContentBox } from "../ContentBox/ContentBox";
import { Section, Container } from "../Layout";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";
import {
  GlobalsDocumentData,
  PageDocumentData,
} from "../../../prismicio-types";
import { useProgress } from "@/hooks/useProgress";
import { useLang } from "@/utils/getLang";
import { asLink } from "@prismicio/client";
import { useLessonProgress } from "@/hooks/useLessonProgress";

interface DefaultHeroProps {
  page: PageDocumentData | undefined;
  isContactPage?: boolean;
  global?: GlobalsDocumentData | undefined;
}

export const DefaultHero = ({
  page,
  global,
  isContactPage = false,
}: DefaultHeroProps) => {
  const imageLeft = page?.image_left ? "md:flex-row" : "md:flex-row-reverse";
  const imageExists = page?.image?.url;
  const { progressData } = useProgress();
  const lang = useLang();
  const { lessonDoc } = useLessonProgress();
  const lessonLink = asLink(lessonDoc) || `${lang}/modules`;

  let noProgressMade;

  if (!progressData) {
    noProgressMade = true;
  } else if (progressData.length === 0) {
    noProgressMade = true;
  } else {
    noProgressMade = progressData.every((item) => item.completed === true);
  }

  return (
    <Section backgroundColor={page?.background_color}>
      <Container>
        <div
          className={`min-h-[600px] items-center justify-center flex flex-col-reverse ${imageExists && `${imageLeft} md:gap-14 gap-10`}`}
        >
          <ContentBox
            title={page?.title || ""}
            content={
              <div>
                <PrismicRichText field={page?.body} components={components} />
                {isContactPage && (
                  <div className="mt-4">
                    <p>
                      <b>
                        {global?.email_label || "Email"}: {global?.email}
                      </b>
                    </p>
                    <p>
                      <b>
                        {global?.phone_label || "Phone"}: {global?.phone}
                      </b>
                    </p>
                  </div>
                )}
              </div>
            }
            buttons={[
              <div
                className="flex flex-wrap gap-2 md:justify-start justify-center"
                key="buttons"
              >
                <FixedPrismicLink link={lessonLink} className="btn btn-primary">
                  {noProgressMade
                    ? global?.start_orientation
                    : global?.continue_orientation}
                </FixedPrismicLink>

                {page?.button &&
                  Array.isArray(page.button) &&
                  page.button.map(
                    (item, index) =>
                      item.text && (
                        <FixedPrismicLink
                          key={index}
                          link={item}
                          className={`btn ${index === 0 ? "btn-primary" : "btn-outline"}`}
                          target={
                            item.link_type === "Web" ? item.target : undefined
                          }
                          rel={
                            item.link_type === "Web" && item.target === "_blank"
                              ? "noopener noreferrer"
                              : undefined
                          }
                        >
                          {item.text}
                        </FixedPrismicLink>
                      )
                  )}
              </div>,
            ]}
            width="full"
            containerClassName={`${
              imageExists
                ? "w-full md:w-1/2 gap-7 text-center md:text-start items-center justify-center"
                : "w-full items-center justify-center"
            }
          `}
            titleGap="gap-2"
          />
          {imageExists && (
            <ResponsiveImage
              image={page?.image}
              containerClassName="w-full md:w-1/2 flex justify-center rounded-2xl"
            />
          )}
        </div>
      </Container>
    </Section>
  );
};
