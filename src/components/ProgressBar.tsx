import { getColor } from "@/utils/getColor";

interface ProgressBarProps {
  progress: number | undefined;
  progressLabel?: boolean;
  border?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  progressLabel = false,
  border = false,
}) => {
  const color = getColor(progress);
  // Just to give the visual  the Figma shows for 0% so its not an empty bar
  const progressShown = progress == 0 ? 2 : progress;
  return (
    <>
      {progressLabel && <span className="font-bold">{progress}% Complete</span>}
      <div
        className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden"
        style={{
          border: border ? `1px solid ${color}` : "none",
        }}
      >
        <div
          className="h-2.5 rounded-full"
          style={{ width: `${progressShown}%`, backgroundColor: color }}
        ></div>
      </div>
    </>
  );
};
