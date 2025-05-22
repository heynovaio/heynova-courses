// utils/getLessonsByModule.ts
import { createClient } from "@/prismicio";
import {
  LessonPageDocument,
  LessonQuizPageDocument,
  LessonFeedbackPageDocument,
} from "../../prismicio-types";
import * as prismic from "@prismicio/client";
import { useQuery } from "@tanstack/react-query";

export type AnyLessonDocument =
  | LessonPageDocument
  | LessonQuizPageDocument
  | LessonFeedbackPageDocument;

export async function fetchLessonsByModule(
  moduleId: string,
  lang: string
): Promise<AnyLessonDocument[]> {
  if (!moduleId) return [];

  const client = createClient();

  try {
    const results = await Promise.allSettled([
      client.getAllByType("lesson_page", {
        lang,
        filters: [prismic.filter.at("my.lesson_page.module", moduleId)],
        graphQuery: `{
            lesson_page {
              uid
              title
              meta_title
              lesson_number
            }
          }`,
      }),

      client.getAllByType("lesson_quiz_page", {
        lang,
        filters: [prismic.filter.at("my.lesson_quiz_page.module", moduleId)],
        graphQuery: `{
            lesson_quiz_page {
              uid
              title
              meta_title
              lesson_number
            }
          }`,
      }),

      client.getAllByType("lesson_feedback_page", {
        lang,
        filters: [
          prismic.filter.at("my.lesson_feedback_page.module", moduleId),
        ],
        graphQuery: `{
            lesson_feedback_page {
              uid
              title
              meta_title
              lesson_number
            }
          }`,
      }),
    ]);

    const [lessonPagesResult, quizPagesResult, feedbackPagesResult] = results;

    const lessonPages =
      lessonPagesResult.status === "fulfilled" ? lessonPagesResult.value : [];
    const quizPages =
      quizPagesResult.status === "fulfilled" ? quizPagesResult.value : [];
    const feedbackPages =
      feedbackPagesResult.status === "fulfilled"
        ? feedbackPagesResult.value
        : [];

    return [...lessonPages, ...quizPages, ...feedbackPages];
  } catch (error) {
    return [];
  }
}

export function useLessonsByModule(moduleId: string, lang: string) {
  return useQuery<AnyLessonDocument[], Error>({
    queryKey: ["lessonsByModule", moduleId, lang],
    queryFn: () => fetchLessonsByModule(moduleId, lang),
  });
}
