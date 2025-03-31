import { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/prismicio";
import { getLocales } from "@/utils/getLocales";
import * as prismic from "@prismicio/client";
import SimpleLayout from "@/components/Layout/SimpleLayout";
import { LessonList } from "@/components/LessonList/LessonList";
import { LessonProvider } from "@/providers/LessonProvider";
import {
  LessonPageDocument,
  TableOfContentsSlice,
} from "../../../../../../prismicio-types";
import ActiveLesson from "@/components/ActiveLesson";
import { LessonNavButtons } from "@/components";

type Params = { uid: string; lang: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { uid, lang } = await params;
  const client = createClient();
  const page = await client
    .getByUID("lesson_page", uid, { lang })
    .catch(() => notFound());

  return {
    title: page.data.meta_title || "Lessons | Teacher Orientation",
    description: page.data.meta_description,
    openGraph: {
      title: page.data.meta_title ?? undefined,
      images: [{ url: page.data.meta_image.url ?? "" }],
    },
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { uid, lang } = await params;
  const client = createClient();

  const page = await client
    .getByUID("lesson_page", uid, {
      lang,
      fetchLinks: ["module.title", "module.uid", "module.module_number"],
    })
    .catch(() => notFound());

  const global = await client.getSingle("globals", { lang });

  const lessonModule = page.data.module as
    | (prismic.FilledContentRelationshipField & {
        data: { title: string; module_number: number };
      })
    | null;
  const moduleTitle = lessonModule?.data?.title || "Lesson Module";

  const moduleUid = lessonModule?.uid;
  const moduleNumber = lessonModule?.data?.module_number || -1;

  const lessons = await client.getAllByType("lesson_page", {
    lang,
    filters: [
      prismic.filter.at("my.lesson_page.module", lessonModule?.id || ""),
    ],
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

<<<<<<< HEAD
=======
  const nextModule = await client.getFirst({
    filters: [
      prismic.filter.at("my.module.module_number", Number(moduleNumber) + 1),
    ],
    lang,
  });

  const nextModuleLesson = nextModule
    ? await client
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
        .catch(() => null)
    : null;

>>>>>>> 7cf97d0 (Added language styling)
  const locales = await getLocales(page, client);

  const anchorSlices = page.data.slices.filter(
    (slice) => slice.slice_type === "table_of_contents"
  ) as TableOfContentsSlice[];

  const anchorIds = anchorSlices.map((slice) => ({
    id: slice.id,
    label: slice.primary?.anchor_id || "",
    lessonUid: page.uid,
  }));

  return (
<<<<<<< HEAD
    <LessonProvider moduleNumber={moduleNumber} lang={lang} activeLesson={page} lessons={lessons}>
=======
    <LessonProvider
      activeLesson={page}
      lessons={lessons}
      nextModuleLesson={
        nextModuleLesson ? (nextModuleLesson as LessonPageDocument) : undefined
      }
    >
>>>>>>> 7cf97d0 (Added language styling)
      <SimpleLayout
        global={global.data}
        locales={locales}
        sidebar={
          <nav className="flex gap-4 flex-col sticky top-4">
            <LessonNavButtons moduleUid={moduleUid} global={global.data} />
            <div className="hidden w-full md:block">
              <LessonList context={{ anchorIds, lang }} />
            </div>
          </nav>
        }
        className={`w-full md:w-[70%] ${locales[0].lang === "iu" ? "lang-iu" : ""}`}
        title={"Lessons"}
        links={[
          { label: "Modules", href: "/modules" },
          { label: moduleTitle, href: `/modules?module=${moduleUid}` },
          { label: page.data.meta_title || "Lesson" },
        ]}
        isLessonPage
        context={{ anchorIds, lang }}
      >
        <ActiveLesson context={{ lang, anchorIds, global: global.data }} />
      </SimpleLayout>
    </LessonProvider>
  );
}

export async function generateStaticParams() {
  const client = createClient();

  const pages = await client
    .getAllByType("lesson_page", {
      lang: "*",
      fetchLinks: ["module.uid"],
    })
    .catch(() => []);

  return pages
    .filter((page) => {
      return page.data.module && prismic.isFilled.contentRelationship(page.data.module);
    })
    .map((page) => {
      return {
        uid: page.uid,
        parent: (page.data.module as prismic.FilledContentRelationshipField).uid ,
        lang: page.lang,
      };
    });
}

