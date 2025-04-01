import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/prismicio";
import * as prismic from "@prismicio/client";
import { LessonPageDocument } from '../../prismicio-types';

type Props = {
  moduleNumber: number;
  lang: string;
};

export const useNextModuleLesson = ({ moduleNumber, lang }: Props) => {
  return useQuery({
    queryKey: ["next-module-lesson", moduleNumber, lang],
    queryFn: async (): Promise<LessonPageDocument | null> => {
      const client = createClient();

      const nextModule = await client
        .getFirst({
          filters: [
            prismic.filter.at("my.module.module_number", moduleNumber + 1),
          ],
          lang,
        })
        .catch(() => null);

      if (!nextModule) return null;

      const nextLesson = await client
        .getFirst({
          filters: [prismic.filter.at("my.lesson_page.module", nextModule.id)],
          orderings: [
            { field: "my.lesson_page.lesson_number", direction: "asc" },
          ],
          graphQuery: `
            {
              lesson_page {
                uid
                title
                lesson_number
                module {
                  ... on module {
                    module_number
                  }
                }
              }
            }
          `,
          lang,
        })
        .catch(() => null);

      if (nextLesson && nextLesson.uid) {
        return nextLesson as LessonPageDocument;
      }
      return null;
    },
    enabled: !!lang && typeof moduleNumber === "number",
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};
