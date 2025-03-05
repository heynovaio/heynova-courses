interface ProgressBarProps {
  progress: number;
  color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = "#2563eb",
}) => {
  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
      <div
        className="h-2.5 rounded-full"
        style={{ width: `${progress}%`, backgroundColor: color }}
      ></div>
    </div>
  );
};
