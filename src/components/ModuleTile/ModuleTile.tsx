import { ImageField, RichTextField } from "@prismicio/client";
import { FaCheck } from "react-icons/fa";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";
import { PrismicRichText } from "@prismicio/react";

export interface ModuleTileProps {
  title?: string | RichTextField;
  time?: number;
  progress?: number;
  status?: "completed" | "in-progress" | "not-started";
  open?: boolean;
  image?: ImageField;
}

export const ModuleTile: React.FC<ModuleTileProps> = ({
  title = "Module Title",
  time = "2",
  progress = "50%",
  status = "completed",
  open = false,
  image,
}) => {
  const isCompleted = status === "completed";
  const isOpen = open ? "open" : "closed";

  return (
    <div
      className={`p-5 rounded-2xl flex flex-wrap relative module-tile ${status} ${isOpen}`}
    >
      {/* Icon */}
      {isCompleted && <FaCheck className="absolute top-5 right-5 text-black" />}

      {/* Image */}
      {image && <ResponsiveImage image={image} />}

      {/* Details */}
      <div className="flex flex-col w-full gap-2">
        {typeof title === "string" ? (
          <h4 className="mb-0">{title}</h4>
        ) : (
          <PrismicRichText field={title} />
        )}
        <p>Time Estimate: {time} hr</p>
        {/* Progress Bar */}
        <span className={`rounded-2xl w-full progress-bar ${status} ${isOpen}`}>
          Progress: {progress}
        </span>
      </div>
    </div>
  );
};
