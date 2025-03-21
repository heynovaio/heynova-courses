import { Metadata } from "next";
import { notFound } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import { createClient } from "@/prismicio";
import { getLocales } from "@/utils/getLocales";
import { components } from "@/slices";
import * as prismic from "@prismicio/client";
import SimpleLayout from "@/components/Layout/SimpleLayout";
import { LessonList } from "@/components/LessonList/LessonList";
import { LessonProvider } from "@/providers/LessonProvider";
import { TableOfContentsSlice } from "../../../../../../prismicio-types";
import { LessonHero } from "@/components";
import ActiveLesson from "@/components/ActiveLesson";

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
      fetchLinks: ["module.meta_title"],
    })
    .catch(() => notFound());

  const global = await client.getSingle("globals", { lang });

  const lessonModule = page.data
    .module as prismic.FilledContentRelationshipField & {
    data: { title: string | undefined };
    uid: string;
  };

  const lessons = await client.getAllByType("lesson_page", {
    lang,
    filters: [prismic.filter.at("my.lesson_page.module", lessonModule.id)],
    graphQuery: `
      {
        lesson_page {
          uid
          meta_title
          meta_description
          lesson_number
          audio_button
          module {
            ... on module {
              uid
              title
            }
          }
        }
      }
    `,
  });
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
    <LessonProvider activeLesson={page} lessons={lessons}>
      <SimpleLayout
        global={global.data}
        locales={locales}
        sidebar={<LessonList context={{ anchorIds, lang }} />}
        className={"w-full md:w-[70%]"}
        title={page.data.meta_title || "Lesson"}
        subtitle={page.data.meta_description as string}
        links={[
          { label: "Modules", href: "/modules" },
          { label: lessonModule.data?.title || "Lesson Module", href:`/modules/${lessonModule.uid}`},
          { label: page.data.meta_title || "Lesson" },
        ]}
      >
        <ActiveLesson global={global.data} />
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
    .catch(() => notFound());

  return pages.map((page) => {
    return {
      uid: page.uid,
      parent:
        page.data.module && "uid" in page.data.module
          ? page.data.module.uid
          : "unknown",
      lang: page.lang,
    };
  });
}
