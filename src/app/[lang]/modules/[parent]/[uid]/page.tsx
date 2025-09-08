import { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/prismicio";
import { getLocales } from "@/utils/getLocales";
import { getContactUrl } from "@/utils/getContactPage";
import * as prismic from "@prismicio/client";
import SimpleLayout from "@/components/Layout/SimpleLayout";
import { LessonList } from "@/components/LessonList/LessonList";
import { LessonProvider } from "@/providers/LessonProvider";
import { TableOfContentsSlice } from "../../../../../../prismicio-types";
import ActiveLesson from "@/components/ActiveLesson";
import { LessonNavButtons } from "@/components";
import { isFilled } from "@prismicio/helpers";
import { localeMap } from "@/constants/languages";

type Params = { uid: string; lang: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { uid, lang } = await params;
  const client = createClient();

  const [lessonPage, quizPage, feedbackPage] = await Promise.all([
    client
      .getByUID("lesson_page", uid, {
        lang: localeMap[lang],
        fetchLinks: ["module.title", "module.uid", "module.module_number"],
      })
      .catch(() => null),

    client
      .getByUID("lesson_quiz_page", uid, {
        lang: localeMap[lang],
        fetchLinks: ["module.title", "module.uid", "module.module_number"],
      })
      .catch(() => null),

    client
      .getByUID("lesson_feedback_page", uid, {
        lang: localeMap[lang],
        fetchLinks: ["module.title", "module.uid", "module.module_number"],
      })
      .catch(() => null),
  ]);

  const page = lessonPage || quizPage || feedbackPage;

  if (!page) return notFound();

  const moduleRel = (page.data as any).module as
    | prismic.ContentRelationshipField<"module">
    | undefined;

  let moduleNumber: number | string | undefined;
  let moduleTitle: string | undefined;

  if (moduleRel && isFilled.contentRelationship(moduleRel)) {
    const moduleDoc = await client.getByID(moduleRel.id, {
      lang: localeMap[lang],
    });
    moduleNumber = (moduleDoc.data as any)?.module_number;
    moduleTitle = (moduleDoc.data as any)?.title;
  }

  const fallbackLabel = lessonPage ? "Lesson" : quizPage ? "Quiz" : "Feedback";

  const primaryTitle =
    (page.data as any)?.meta_title ||
    (page.data as any)?.title ||
    (page.data as any)?.heading ||
    fallbackLabel;

  const moduleDisplay =
    moduleNumber != null && moduleNumber !== ""
      ? `Module ${moduleNumber}`
      : moduleTitle || "Module";

  const courseTitle = process.env.NEXT_PUBLIC_CLIENT_NAME;

  const finalTitle = `${primaryTitle} | ${moduleDisplay}${
    courseTitle ? ` | ${courseTitle}` : ""
  } | Connected North`;

  return {
    title: finalTitle,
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

  const [lessonPage, quizPage, feedbackPage] = await Promise.all([
    client
      .getByUID("lesson_page", uid, {
        lang: localeMap[lang],
        fetchLinks: ["module.title", "module.uid", "module.module_number"],
      })
      .catch(() => null),

    client
      .getByUID("lesson_quiz_page", uid, {
        lang: localeMap[lang],
        fetchLinks: ["module.title", "module.uid", "module.module_number"],
      })
      .catch(() => null),

    client
      .getByUID("lesson_feedback_page", uid, {
        lang: localeMap[lang],
        fetchLinks: ["module.title", "module.uid", "module.module_number"],
      })
      .catch(() => null),
  ]);

  const page = lessonPage || quizPage || feedbackPage;

  if (!page) return notFound();

  const global = await client.getSingle("globals", {
    lang: localeMap[lang],
  });
  const contactUrl = await getContactUrl();

  const lessonModule = page.data.module as
    | (prismic.FilledContentRelationshipField & {
        data: { title: string; module_number: number };
      })
    | null;
  const moduleTitle = lessonModule?.data?.title || "Lesson Module";

  const moduleUid = lessonModule?.uid;
  const moduleNumber = lessonModule?.data?.module_number || -1;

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
    <LessonProvider
      moduleNumber={moduleNumber}
      lang={localeMap[lang]}
      activeLesson={page}
      airtableModuleCompletedFieldId={
        process.env.AIRTABLE_MODULES_COMPLETED_FIELD_ID
      }
    >
      <SimpleLayout
        global={global.data}
        locales={locales}
        sidebar={
          <nav className="flex gap-4 flex-col sticky top-4">
            <LessonNavButtons
              moduleUid={moduleUid}
              global={global.data}
              contactUrl={contactUrl}
            />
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
          { label: page.data.meta_title || page.data.title || "Lesson" },
        ]}
        isLessonPage
        context={{ anchorIds, lang: localeMap[lang] }}
      >
        <ActiveLesson
          context={{ lang: localeMap[lang], anchorIds, global: global.data }}
        />
      </SimpleLayout>
    </LessonProvider>
  );
}

export async function generateStaticParams() {
  const client = createClient();

  const [lessonPages, quizPages, feedbackPages] = await Promise.all([
    client.getAllByType("lesson_page", {
      lang: "*",
      fetchLinks: ["module.uid"],
    }),
    client.getAllByType("lesson_quiz_page", {
      lang: "*",
      fetchLinks: ["module.uid"],
    }),
    client.getAllByType("lesson_feedback_page", {
      lang: "*",
      fetchLinks: ["module.uid"],
    }),
  ]);

  const allPages = [...lessonPages, ...quizPages, ...feedbackPages];

  return allPages
    .filter((page) => {
      return (
        page.data.module &&
        prismic.isFilled.contentRelationship(page.data.module)
      );
    })
    .map((page) => ({
      uid: page.uid,
      parent: (page.data.module as prismic.FilledContentRelationshipField).uid,
      lang: page.lang,
    }));
}
