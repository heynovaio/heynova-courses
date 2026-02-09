import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";
import { createClient } from "@/prismicio";
import { getLocales } from "@/utils/getLocales";
import { components } from "@/slices";
import { Layout } from "@/components/Layout/Layout";
import { localeMap } from "@/constants/languages";
import { fixHref } from "@/utils/fixHref";

type Params = { uid: string; lang: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { uid, lang } = await params;

  const client = createClient();
  const page = await client
    .getByUID("page", uid, {
      lang: localeMap[lang],
    })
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

export default async function Page({ params }: { params: Promise<Params> }) {
  const { uid, lang } = await params;

  const client = createClient();

  const global = await client.getSingle("globals", {
    lang: localeMap[lang],
  });
  const prices = await client.getSingle("prices", { lang });

  const redirectHomeToModules = global.data.redirect_home_to_modules || false;

  if (redirectHomeToModules && uid === "home") {
    if (process.env.NODE_ENV === "development") {
      redirect(`/modules`);
    }

    redirect(`/${lang}/${process.env.NEXT_PUBLIC_SUBPATH_NAME}/modules`);
  }

  const page = await client
    .getByUID("page", uid, {
      lang: localeMap[lang],
    })
    .catch(() => notFound());

  const menus = await client.getSingle("menus", {
    lang: localeMap[lang],
  });

  const locales = await getLocales(page, client);

  const isContactPage = page.uid === "contact" || page.uid === "contact-us";

  return (
    <Layout
      global={global.data}
      locales={locales}
      menus={menus.data}
      page={page.data}
      isContactPage={isContactPage}
    >
      <SliceZone
        slices={page.data.slices}
        components={components}
        context={{
          lang: localeMap[lang],
          pricesDocumentData: prices.data,
        }}
      />
    </Layout>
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
