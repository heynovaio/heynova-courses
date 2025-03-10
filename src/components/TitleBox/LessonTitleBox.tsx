interface LessonTitleBoxProps {
  title: string;
  subtitle: string;
  progress: number;
}

export const LessonTitleBox: React.FC<LessonTitleBoxProps> = ({
  title,
  subtitle,
  progress,
}) => {
  return (
    <div className="flex flex row gap-3">
      <div>
        <p>{subtitle}</p>
        <h1>{title}</h1>
      </div>
    </div>
  );
};
