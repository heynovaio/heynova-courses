import { Metadata } from "next";
import { notFound } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import { createClient } from "@/prismicio";
//import { getLocales } from "@/utils/getLocales";
import { components } from "@/slices";

type Params = { lang: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { lang } = await params;
  const client = createClient();
  const page = await client
    .getSingle("module_hub_page", { lang })
    .catch(() => notFound());

  return {
    title: "page",
    description: page.data.meta_description,
    openGraph: {
      title: page.data.meta_title ?? undefined,
      images: [{ url: page.data.meta_image.url ?? "" }],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<Params>;
}) {
  const { lang } = await params;
  const client = createClient();
  const page = await client.getSingle("module_hub_page", { lang });

  const lessons = await client.getAllByType("lesson_page", {
    lang,
    graphQuery: `
      {
        lesson_page {
          meta_title
          uid
          meta_description
          data {
            module {
              ... on module {
                uid
              }
            }
          }
        }
      }
    `,
  });
  const modules = await client.getAllByType("module", {
    lang,
    graphQuery: `
      {
        module {
          uid
          data {
            module_number
          }
        }
      }
    `,
  });

  console.log('lessions', lessons);
  console.log('modules', modules);
  // const global = await client.getSingle("globals", { lang });
  // const menus = await client.getSingle("menus", { lang });

  // const locales = await getLocales(page, client);

  return (
    <>
      <SliceZone
        slices={page.data.slices}
        components={components}
        context={{ lang }}
      />
    </>
  );
}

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