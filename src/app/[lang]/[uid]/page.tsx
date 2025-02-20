import { Metadata } from "next";
import { notFound } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";
import { createClient } from "@/prismicio";
import { getLocales } from "@/utils/getLocales";
import { components } from "@/slices";

export async function generateMetadata({
  params: { uid, lang },
}: {
  params: { uid: string; lang: string };
}): Promise<Metadata> {
  const client = createClient();
  const page = await client
    .getByUID("page", uid, { lang })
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
  params: { uid, lang },
}: {
  params: { uid: string; lang: string };
}) {
  const client = createClient();
  const page = await client.getByUID("page", uid, { lang });
  const global = await client.getSingle("globals", { lang });
  const menus = await client.getSingle("menus", { lang });

  const locales = await getLocales(page, client);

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
    .getAllByType("page", {
      lang: "*",
      filters: [prismic.filter.not("my.page.uid", "home")],
    })
    .catch(() => notFound());

  return pages.map((page) => {
    return {
      uid: page.uid,
      lang: page.lang,
    };
  });
}