import { ImageField, RichTextField } from "@prismicio/client";
import { FaCheck } from "react-icons/fa";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";
import { PrismicRichText } from "@prismicio/react";

export interface LessonTileProps {
  title?: string | RichTextField;
  content?: string | RichTextField;
  time?: number;
  progress?: number;
  status?: "completed" | "in-progress" | "not-started";
  open?: boolean;
  image?: ImageField;
}

export const LessonTile: React.FC<LessonTileProps> = ({
  title = "Module Title",
  content = "Module Content",
  time = "2",
  progress = "50%",
  status = "completed",
  open = false,
  image,
}) => {
  const isCompleted = status === "completed";
  const isOpen = open ? "open" : "closed";

  const getButtons = () => {
    switch (status) {
      case "completed":
        return (
          <button className="btn btn-outline flex gap-2 justify-center items-center">
            <FaCheck />
            Completed
          </button>
        );
      case "in-progress":
        return <button className="btn btn-primary">Continue</button>;
      case "not-started":
        return <button className="btn btn-secondary">Start Now</button>;
      default:
        return null;
    }
  };

  return (
    <div
      className={`p-5 rounded-2xl w-full flex flex-wrap module-tile ${status} ${isOpen}`}
    >
      {/* Image */}
      {image && <ResponsiveImage image={image} />}

      {/* Details */}
      <div className="flex flex-wrap gap-2 justify-between w-full">
        {/* Button */}
        {<div className="order-1">{getButtons()}</div>}
        <div>
          <p>Time Estimate: {time} hr</p>

          {typeof title === "string" ? (
            <h4 className="mb-0">{title}</h4>
          ) : (
            <PrismicRichText field={title} />
          )}

          {typeof content === "string" ? (
            <p>{content}</p>
          ) : (
            <PrismicRichText field={content} />
          )}
        </div>
      </div>
      {/* Progress Bar */}
      <span className={`rounded-2xl w-full progress-bar ${status} ${isOpen}`}>
        Progress: {progress}
      </span>
    </div>
  );
};
