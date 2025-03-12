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
import { Breadcrumb } from "../Breadcrumb";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { AudioButton } from "../Buttons/AudioButton";
import { PrintButton } from "../Buttons/PrintButton";

export interface ModuleTileProps {
  title?: string | RichTextField | KeyTextField;
  time?: number | NumberField;
  status?: "not-started" | "in-progress" | "completed";
  progress?: number;
  open?: boolean;
  image?: ImageField;
  onClick?: () => void;
  global: GlobalsDocumentData;
}

export const ModuleTile: React.FC<ModuleTileProps> = ({
  title = "Module Title",
  time = "2",
  progress = "50",
  open = false,
  image,
  onClick,
  global,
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
    <button
      className={`p-5 rounded-2xl flex flex-wrap md:flex-nowrap gap-8 relative module-tile text-start ${status} ${isOpen}`}
      onClick={onClick}
    >
      {/* Icon */}
      {isCompleted && (
        <FaCheck className="absolute top-5 right-5 text-black rounded-" />
      )}

      {/* Image */}
      {image && (
        <ResponsiveImage
          image={image}
          imageHeightClassName="max-w-[134px] w-full h-full"
          containerClassName="rounded-2xl aspect-square"
        />
      )}

      {/* Details */}
      <div className="flex flex-col w-full gap-2">
        {typeof title === "string" ? (
          <h3 className="mb-0">{title}</h3>
        ) : (
          <PrismicRichText field={title} />
        )}
        <p>{global.time_estimate || "Time Estimate"}: {time}</p>
        {/* Progress Bar */}

        <ProgressBar progress={25} />
        <AudioButton />
        <PrintButton />
      </div>
    </button>
  );
};
