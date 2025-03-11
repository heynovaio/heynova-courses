import { ProgressBar } from "../ProgressBar";

interface LessonTitleBoxProps {
  title: string;
  progress: number;
}

export const LessonTitleBox: React.FC<LessonTitleBoxProps> = ({
  title,

  progress,
}) => {
  return (
    <div className="flex w-full bg-[#F3F9FF] p-[40px]">
      <div className="flex flex-col w-full">
        <h2>{title}</h2>
        <ProgressBar progress={progress} color="#693F8A" />
      </div>
    </div>
  );
};
