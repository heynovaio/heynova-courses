import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";
import { createClient } from "@/prismicio";
//import { getLocales } from "@/utils/getLocales";
import { components } from "@/slices";
import { Metadata } from "next";
import { Layout } from "@/components";
import { getLocales } from "@/utils/getLocales";
import { localeMap } from "@/constants/languages";
import { fixHref } from "@/utils/fixHref";

type Params = { lang: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { lang } = await params;
  const client = createClient();
  const page = await client
    .getByUID("page", "home", {
      lang: localeMap[lang],
    })
    .catch(() => notFound());

  return {
    title:
      page.data.meta_title ||
      prismic.asText(page.data.title) ||
      `Home | ${process.env.NEXT_PUBLIC_CLIENT_NAME}`,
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

  const global = await client.getSingle("globals", {
    lang: localeMap[lang],
  });

  const prices = await client.getSingle("prices", {
    lang: localeMap[lang],
  });
  console.log("prices document data:", prices);

  const redirectToModules = global.data.redirect_home_to_modules || false;

  if (redirectToModules) {
    if (process.env.NODE_ENV === "development") {
      redirect(`/modules`);
    }

    redirect(`/${lang}/${process.env.NEXT_PUBLIC_SUBPATH_NAME}/modules`);
  }

  const page = await client
    .getByUID("page", "home", {
      lang: localeMap[lang],
    })
    .catch(() => notFound());

  const menus = await client.getSingle("menus", {
    lang: localeMap[lang],
  });

  const locales = await getLocales(page, client);

  return (
    <Layout
      global={global.data}
      locales={locales}
      menus={menus.data}
      page={page.data}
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
