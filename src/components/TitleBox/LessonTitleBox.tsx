import { ProgressBar } from "../ProgressBar";

interface LessonTitleBoxProps {
  title: string;
  progress: number | undefined;
  showProgressBar: boolean;
}

export const LessonTitleBox: React.FC<LessonTitleBoxProps> = ({
  title,
  progress,
  showProgressBar,
}) => {
  return (
    <div className="flex w-full bg-complementary p-10 print:p-2">
      <div className="flex flex-col w-full md:gap-2">
        <h2>{title}</h2>
        {showProgressBar && (
          <ProgressBar progress={progress} progressLabel={true} />
        )}
      </div>
    </div>
  );
};
