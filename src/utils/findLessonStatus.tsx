import {
  LessonPageDocument,
  LessonQuizPageDocument,
  LessonFeedbackPageDocument,
} from "../../prismicio-types";

export const findLessonStatus = (
  lesson:
    | LessonPageDocument
    | LessonQuizPageDocument
    | LessonFeedbackPageDocument,
  completedLessons:
    | (
        | LessonPageDocument
        | LessonQuizPageDocument
        | LessonFeedbackPageDocument
      )[]
    | null,
  incompleteLesson:
    | (LessonPageDocument | LessonQuizPageDocument | LessonFeedbackPageDocument)
    | null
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
