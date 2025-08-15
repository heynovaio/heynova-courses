import { getColor } from "@/utils/getColor";
import { GlobalsDocumentData } from "../../prismicio-types";

interface ProgressBarProps {
  progress: number | undefined;
  progressLabel?: boolean;
  border?: boolean;
  global?: GlobalsDocumentData;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  progressLabel = false,
  border = false,
  global,
}) => {
  const color = getColor(progress);
  // Just to give the visual  the Figma shows for 0% so its not an empty bar
  const progressShown = progress == 0 ? 2 : progress;
  return (
    <div className="print:hidden">
      {progressLabel && (
        <span className="font-bold">
          {progress}% {global?.complete || "Complete"}
        </span>
      )}
      <div
        className="w-full bg-complementary rounded-full h-3.5 overflow-hidden border-gray-400"
        style={{
          border: `1px solid rgba(66, 66, 66, .5)`,
        }}
      >
        <div
          className="h-3 rounded-full"
          style={{ width: `${progressShown}%`, backgroundColor: color }}
        ></div>
      </div>
    </div>
  );
};
