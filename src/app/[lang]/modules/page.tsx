// Module Page
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/prismicio";
import { getLocales } from "@/utils/getLocales";
import { ModuleFilterProvider } from "@/providers/ModuleFilterProvider";
import ActiveModule from "@/components/ActiveModule";
import SimpleLayout from "@/components/Layout/SimpleLayout";
import ModulesList from "@/components/ModulesList";
import { ModulesListPopover } from "@/components/ModulesList/ModulesListDialog";
import { localeMap } from "@/constants/languages";

type Params = { lang: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { lang } = await params;
  const client = createClient();
  const page = await client
    .getSingle("module_hub_page", {
      lang: localeMap[lang],
    })
    .catch(() => notFound());

  const pageTitle = `${page.data.meta_title || "Modules"}  | ${process.env.NEXT_PUBLIC_CLIENT_NAME || "Courses"} | Connected North`;

  return {
    title: pageTitle,
    description: page.data.meta_description,
    openGraph: {
      title: page.data.meta_title ?? undefined,
      images: [{ url: page.data.meta_image.url ?? "" }],
    },
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { lang } = await params; // Use lang as currentLang

  const client = createClient();
  const page = await client
    .getSingle("module_hub_page", {
      lang: localeMap[lang],
    })
    .catch(() => notFound());
  const modules = await client.getAllByType("module", {
    lang: localeMap[lang],
  });
  const global = await client.getSingle("globals", {
    lang: localeMap[lang],
  });

  const locales = await getLocales(page, client);

  const [lessonPages, quizPages, feedbackPages] = await Promise.all([
    client.getAllByType("lesson_page", {
      lang: localeMap[lang],
      graphQuery: `
        {
          lesson_page {
            uid
            title
            meta_title
            meta_description
            meta_image
            time_estimate
            lesson_number
            module {
              ... on module {
                uid
              }
            }
          }
        }
      `,
    }),
    client.getAllByType("lesson_quiz_page", {
      lang: localeMap[lang],
      graphQuery: `
        {
          lesson_quiz_page {
            uid
            title
            meta_title
            meta_description
            meta_image
            time_estimate
            lesson_number
            module {
              ... on module {
                uid
              }
            }
          }
        }
      `,
    }),
    client.getAllByType("lesson_feedback_page", {
      lang: localeMap[lang],
      graphQuery: `
        {
          lesson_feedback_page {
            uid
            title
            meta_title
            meta_description
            meta_image
            time_estimate
            lesson_number
            module {
              ... on module {
                uid
              }
            }
          }
        }
      `,
    }),
  ]);

  const allLessons = [...lessonPages, ...quizPages, ...feedbackPages];

  const extendedModules = modules.map((mod) => {
    const relatedLessons = allLessons.filter(
      (lesson) =>
        lesson.data.module &&
        "uid" in lesson.data.module &&
        lesson.data.module.uid === mod.uid
    );

    return {
      ...mod,
      lessons: relatedLessons,
      completedLessons: [],
      progressPercentage: undefined,
    };
  });

  return (
    <ModuleFilterProvider modules={extendedModules} lessons={allLessons}>
      <SimpleLayout
        global={global.data}
        locales={locales}
        className={`w-full md:w-5/6 ${locales[0].lang === "iu" ? "lang-iu" : ""}`}
        sidebar={
          <div className={`${locales[0].lang === "iu" ? "lang-iu" : ""}`}>
            <ModulesList global={global.data} />
            <div className="md:hidden">
              <ModulesListPopover lang={localeMap[lang]} global={global.data} />
            </div>
          </div>
        }
        title={"Modules"}
        links={[{ label: "Modules" }]}
      >
        <div className="md:block hidden">
          <ActiveModule lang={localeMap[lang]} global={global.data} />{" "}
          {/* Pass lang directly */}
        </div>
      </SimpleLayout>
    </ModuleFilterProvider>
  );
}

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const client = createClient();
  const pages = await client
    .getAllByType("module_hub_page", {
      lang: "*",
    })
    .catch(() => notFound());

  return pages.map((page) => {
    return {
      lang: page.lang,
    };
  });
}
