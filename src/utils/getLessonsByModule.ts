// utils/getLessonsByModule.ts
import { createClient } from "@/prismicio";
import { LessonPageDocument } from "../../prismicio-types";
import * as prismic from "@prismicio/client";
import { useQuery } from "@tanstack/react-query";

export async function fetchLessonsByModule(moduleId: string, lang: string) {
  if (!moduleId) return [];

  const client = createClient();
  const lessons = await client.getAllByType("lesson_page", {
    lang,
    filters: [prismic.filter.at("my.lesson_page.module", moduleId)],
    graphQuery: `
      {
        lesson_page {
          uid
          meta_title
          lesson_number
        }
      }
    `,
  });

  return lessons;
}

export function useLessonsByModule(moduleId: string, lang: string) {
  return useQuery<LessonPageDocument[], Error>({
    queryKey: ["lessonsByModule", moduleId, lang],
    queryFn: () => fetchLessonsByModule(moduleId, lang),
  });
}
