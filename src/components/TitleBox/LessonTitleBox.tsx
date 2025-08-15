import { ProgressBar } from "../ProgressBar";
import { GlobalsDocumentData } from "../../../prismicio-types";

interface LessonTitleBoxProps {
  title: string;
  progress: number | undefined;
  showProgressBar: boolean;
  global: GlobalsDocumentData;
}

export const LessonTitleBox: React.FC<LessonTitleBoxProps> = ({
  title,
  progress,
  showProgressBar,
  global,
}) => {
  return (
    <div className="flex w-full bg-complementary p-10 print:p-2">
      <div className="flex flex-col w-full md:gap-2">
        <h2>{title}</h2>
        {showProgressBar && (
          <ProgressBar
            progress={progress}
            progressLabel={true}
            global={global}
          />
        )}
      </div>
    </div>
  );
};
