// Module Page
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/prismicio";
import { getLocales } from "@/utils/getLocales";
import { ModuleFilterProvider } from "@/providers/ModuleFilterProvider";
import ActiveModule from "@/components/ActiveModule";
import SimpleLayout from "@/components/Layout/SimpleLayout";
import ModulesList from "@/components/ModulesList";
import { Suspense } from "react";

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

export default async function Page({ params }: { params: Promise<Params> }) {
  const { lang } = await params;

  const client = createClient();
  const page = await client
    .getSingle("module_hub_page", { lang })
    .catch(() => notFound());

  const lessons = await client.getAllByType("lesson_page", {
    lang,
    graphQuery: `
      {
        lesson_page {
          uid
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
  });
  const modules = await client.getAllByType("module", {
    lang,
    graphQuery: `
      {
        module {
          uid
          module_number
          title
          time_estimate
          image
        }
      }
    `,
  });

  const global = await client.getSingle("globals", { lang });

  const locales = await getLocales(page, client);

  return (
    <Suspense fallback="loading...">
      <ModuleFilterProvider modules={modules} lessons={lessons}>
        <SimpleLayout
          global={global}
          locales={locales}
          contentWidth={"w-3/4"}
          sidebar={<ModulesList />}
        >
          <ActiveModule />
        </SimpleLayout>
      </ModuleFilterProvider>
    </Suspense>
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
