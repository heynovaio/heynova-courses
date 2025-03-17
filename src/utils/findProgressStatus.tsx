type ProgressStatus = "completed" | "notStarted" | "incomplete" | "default";

interface FindProgressStatusProps {
  progressPercentage?: number | undefined;
}

export const findProgressStatus = ({
  progressPercentage = 0,
}: FindProgressStatusProps): ProgressStatus => {
  if (progressPercentage === 100) {
    return "completed";
  } else if (progressPercentage === 0) {
    return "notStarted";
  } else {
    return "incomplete";
  }
};
