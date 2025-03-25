import { ProgressBar } from "../ProgressBar";

interface LessonTitleBoxProps {
  title: string;
  progress: number | undefined;
}

export const LessonTitleBox: React.FC<LessonTitleBoxProps> = ({
  title,
  progress,
}) => {
  return (
    <div className="flex w-full bg-light-blue p-10 print:p-2">
      <div className="flex flex-col w-full md:gap-2">
        <h2>{title}</h2>
        {/** TODO: Hook up to progress color hook once that is set up */}
        <ProgressBar progress={progress} progressLabel={true} />
      </div>
    </div>
  );
};
