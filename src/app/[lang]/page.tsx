import { notFound } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";
import { createClient } from "@/prismicio";
//import { getLocales } from "@/utils/getLocales";
import { components } from "@/slices";
import { Metadata } from "next";
import { LessonTile, ModuleTile } from "@/components";

type Params = { lang: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { lang } = await params;
  const client = createClient();
  const page = await client
    .getByUID("page", "home", { lang })
    .catch(() => notFound());

  return {
    title: prismic.asText(page.data.title),
    description: page.data.meta_description,
    openGraph: {
      title: page.data.meta_title || undefined,
      images: [
        {
          url: page.data.meta_image.url || "",
        },
      ],
    },
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { lang } = await params;
  const client = createClient();
  const page = await client
    .getByUID("page", "home", { lang })
    .catch(() => notFound());
  // const global = await client.getSingle("globals", { lang });
  // const menus = await client.getSingle("menus", { lang });
  // const locales = await getLocales(page, client);

  return (
    <>
      <h1>Home</h1>
      <SliceZone
        slices={page.data.slices}
        components={components}
        context={{ lang }}
      />
            <div className="max-w-wide flex flex-wrap gap-5">
        {/* Completed, not open */}
        <ModuleTile />

        {/* Completed, open */}
        <ModuleTile status="completed" open />

        {/* In progress, not open */}
        <ModuleTile status="in-progress" />

        {/* In progress, open */}
        <ModuleTile status="in-progress" open />

        {/* Not started, not open */}
        <ModuleTile status="not-started" />

        {/* Not started, open */}
        <ModuleTile status="not-started" open />

        {/* Lesson Tiles */}
        {/* Completed, not open */}
        <LessonTile />

        {/* Completed, open */}
        <LessonTile status="completed" open />

        {/* In progress, not open */}
        <LessonTile status="in-progress" />

        {/* In progress, open */}
        <LessonTile status="in-progress" open />

        {/* Not started, not open */}
        <LessonTile status="not-started" />

        {/* Not started, open */}
        <LessonTile status="not-started" open />
      </div>
    </>
  );
}

export async function generateStaticParams() {
  const client = createClient();

  const pages = await client.getAllByType("page", {
    lang: "*",
    filters: [prismic.filter.at("my.page.uid", "home")],
  });

  return pages.map((page) => {
    return {
      lang: page.lang,
    };
  });
}
