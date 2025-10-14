import { ImageField, KeyTextField, RichTextField } from "@prismicio/client";
import { FaCheck } from "react-icons/fa";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";
import { PrismicLinkProps, PrismicRichText } from "@prismicio/react";
import { GlobalsDocumentData } from "../../../prismicio-types";

export interface LessonTileProps {
  title?: string | RichTextField | KeyTextField;
  content?: string | RichTextField | KeyTextField;
  time?: KeyTextField;
  status?: "completed" | "in-progress" | "not-started" | undefined;
  open?: boolean;
  image?: ImageField;
  global: GlobalsDocumentData;
}

export const LessonTile: React.FC<LessonTileProps> = ({
  title = "Lesson Title",
  content = "",
  time = "",
  status = "completed",
  open = false,
  image,
  global,
}) => {
  const isOpen = open ? "open" : "closed";

  const getButtons = () => {
    switch (status) {
      case "completed":
        return (
          <button className="btn btn-outline flex gap-2 justify-center items-center border-2">
            <FaCheck />
            {global.completed || "Completed"}
          </button>
        );
      case "in-progress":
        return (
          <button className="btn btn-primary">
            {global.continue || "Continue"}
          </button>
        );
      case "not-started":
        return (
          <button className="btn btn-secondary">
            {global.start_now || "Start Now"}
          </button>
        );
      default:
        return undefined;
    }
  };

  return (
    <div
      className={`p-5 hover:bg-hover rounded-xl flex flex-wrap md:flex-nowrap gap-8 justify-center items-center module-tile w-full text-black ${status} ${isOpen}`}
    >
      {/* Image */}
      {image && (
        <ResponsiveImage
          image={image}
          imageHeightClassName="max-w-[134px] w-full h-full"
          containerClassName="rounded-2xl aspect-square"
        />
      )}

      <div className="grid grid-cols-2 gap-1 w-full">
        {/* Title and Time Estimate */}
        <div className="order-1 col-span-2 md:col-span-1 flex flex-col gap-2">
          {typeof title === "string" ? (
            <h3 className="text-xl text-bold">{title}</h3>
          ) : (
            <PrismicRichText field={title} />
          )}

          {time && (
            <p>
              <strong>{global.time_estimate || "Time"}:</strong> {time}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="order-3 col-span-2">
          {typeof content === "string" ? (
            <p>{content}</p>
          ) : (
            <PrismicRichText field={content} />
          )}
        </div>

        {/* Button */}
        <div className="order-4 md:order-2 col-span-2 md:col-span-1 flex justify-center md:justify-end items-start mb-2">
          {getButtons()}
        </div>
      </div>
    </div>
  );
};
