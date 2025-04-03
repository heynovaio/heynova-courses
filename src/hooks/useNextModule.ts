import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/prismicio";
import * as prismic from "@prismicio/client";
import { ModuleDocument } from "../../prismicio-types";

type Props = {
  moduleNumber: number;
  lang: string;
};

export const useNextModule = ({ moduleNumber, lang }: Props) => {
  return useQuery({
    queryKey: ["next-module", moduleNumber, lang],
    queryFn: async () => {
      const client = createClient();

      const nextModule = await client
        .getFirst({
          filters: [
            prismic.filter.at("my.module.module_number", moduleNumber + 1),
          ],
          lang,
        })
        .catch(() => null);

      return nextModule as ModuleDocument;
    },
    enabled: !!lang && typeof moduleNumber === "number",
  });
};
