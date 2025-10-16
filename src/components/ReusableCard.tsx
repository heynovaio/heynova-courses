import { LinkField, RichTextField, ImageField } from "@prismicio/client";
import { PrismicLink, PrismicRichText } from "@prismicio/react";
import { ResponsiveImage } from "./ResponsiveImage/ResponsiveImage";
import clsx from "clsx";

interface ReusableCardProps {
  title?: RichTextField;
  body?: RichTextField;
  button?: LinkField;
  image?: ImageField;
  imageStyle?: boolean;
}

export const ReusableCard: React.FC<ReusableCardProps> = ({
  title,
  body,
  button,
  image,
  imageStyle = false,
}) => {
  const hasImage = image && "url" in image && image.url;
  const hasButton = button && "url" in button && button.url;
  const imgStyle = true;

  return (
    <div
      className={clsx(
        "rounded-[1.25rem] border border-2 border-secondary overflow-hidden p-6 flex flex-col h-full transition-all",
        !hasImage && "justify-center items-center text-center"
      )}
    >
      {hasImage &&
        (imgStyle ? (
          <div className="-mx-6 -mt-6 mb-4 overflow-hidden rounded-t-[1.25rem] h-48">
            <div className="relative w-full h-full">
              <ResponsiveImage
                image={image}
                containerClassName="w-full h-[100%]"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-lg mb-4 overflow-hidden flex justify-start items-start h-48">
            <div className="relative w-full h-full">
              <ResponsiveImage
                image={image}
                containerClassName="h-full"
                className="max-h-full max-w-full object-contain object-left"
              />
            </div>
          </div>
        ))}

      <div
        className={clsx(
          "flex-1 flex flex-col",
          !hasImage && "items-center justify-center"
        )}
      >
        {title && <PrismicRichText field={title} />}
        {body && <PrismicRichText field={body} />}
      </div>

      {hasButton && (
        <PrismicLink
          field={button}
          className={clsx(
            "btn btn-secondary mt-4 inline-block",
            hasImage ? "self-start" : "self-center"
          )}
        >
          {button.text}
        </PrismicLink>
      )}
    </div>
  );
};
