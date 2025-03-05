interface ProgressBarProps {
  progress: number;
  color?: string;
  progressLabel?: boolean;
  border?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = "#2563eb",
  progressLabel = false,
  border = false,
}) => {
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
          style={{ width: `${progress}%`, backgroundColor: color }}
        ></div>
      </div>
    </>
  );
};
