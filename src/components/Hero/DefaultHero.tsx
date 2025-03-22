import { components } from "@/utils";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText } from "@prismicio/react";
import React from "react";
import { ContentBox } from "../ContentBox/ContentBox";
import { Section, Container } from "../Layout";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";
import {
  GlobalsDocumentData,
  PageDocumentData,
} from "../../../prismicio-types";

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
                {page?.button &&
                  Array.isArray(page.button) &&
                  page.button.map(
                    (item, index) =>
                      item.text && (
                        <PrismicNextLink
                          key={index}
                          field={item}
                          className={`btn ${index === 0 ? "btn-primary" : "btn-outline"}`}
                        >
                          {item.text}
                        </PrismicNextLink>
                      ),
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
