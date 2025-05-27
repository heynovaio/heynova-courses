import {
  ImageField,
  KeyTextField,
  NumberField,
  RichTextField,
} from "@prismicio/client";
import { FaCheck } from "react-icons/fa";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";
import { PrismicRichText } from "@prismicio/react";
import { ProgressBar } from "../ProgressBar";
import { GlobalsDocumentData } from "../../../prismicio-types";

export interface ModuleTileProps {
  title?: string | RichTextField | KeyTextField;
  time?: number | NumberField | String;
  status?: "not-started" | "in-progress" | "completed";
  progress?: number | undefined;
  open?: boolean;
  image?: ImageField;
  onClick?: () => void;
  global: GlobalsDocumentData;
  showProgressBar: boolean;
}

export const ModuleTile: React.FC<ModuleTileProps> = ({
  title = "Module Title",
  time = "",
  progress = 0,
  open = false,
  image,
  onClick,
  global,
  showProgressBar,
}) => {
  let status;

  if (progress === 0) {
    status = "not-started";
  } else if (progress === 100) {
    status = "completed";
  } else {
    status = "in-progress";
  }

  const isCompleted = status === "completed";
  const isOpen = open ? "open" : "closed";

  return (
    <div
      className={`px-5 py-3 pr-10 hover:bg-secondary-light w-full rounded-2xl flex flex-wrap md:flex-nowrap gap-8 relative module-tile justify-center text-start cursor-pointer ${status} ${isOpen} focus:outline focus:outline-2 focus:outline-focus-dark`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      role="button"
      tabIndex={0}
    >
      {/* Icon */}
      {isCompleted && (
        <FaCheck className="absolute top-5 right-5 text-black rounded-" />
      )}

      {/* Image */}
      {image && (
        <div className="w-[95px] flex-shrink-0 self-center">
          <ResponsiveImage
            image={image}
            imageHeightClassName="w-full h-full"
            containerClassName="rounded-2xl aspect-square"
          />
        </div>
      )}

      {/* Details */}
      <div className="flex flex-col w-full justify-center gap-4">
        {typeof title === "string" ? (
          <h3 className="mb-0 text-xl">{title}</h3>
        ) : (
          <PrismicRichText field={title} />
        )}
        {time != "None" && (
          <p>
            {global.time_estimate || "Time Estimate"}: {time}
          </p>
        )}
        {/* Progress Bar */}
        {showProgressBar && <ProgressBar progress={progress} />}
      </div>
    </div>
  );
};
