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
      <div className="flex flex-col w-full md:gap-2">
        <h2>{title}</h2>
        {/** TODO: Hook up to progress color hook once that is set up */}
        <ProgressBar progress={progress} color="#693F8A" progressLabel={true} />
      </div>
    </div>
  );
};
