import { LessonPageDocument } from "../../prismicio-types";

export const findLessonStatus = (
  lesson: LessonPageDocument,
  completedLessons: LessonPageDocument[] | null,
  incompleteLesson: LessonPageDocument | null,
): "completed" | "in-progress" | "not-started" => {
  if (completedLessons?.some((completed) => completed.uid === lesson.uid)) {
    return "completed";
  } else if (incompleteLesson?.uid === lesson.uid) {
    // Will always return the first incompleted lesson, this will be the in-progress lesson
    return "in-progress";
  } else {
    return "not-started";
  }
};
