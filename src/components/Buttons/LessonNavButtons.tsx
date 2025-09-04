"use client";

import React from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { fixHref } from "@/utils/fixHref";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
import { useLang } from "@/utils/getLang";

interface LessonNavButtonsProps {
  moduleUid: string | undefined;
  global: GlobalsDocumentData;
  contactUrl: string | null;
}

export const LessonNavButtons = ({
  moduleUid,
  global,
  contactUrl,
}: LessonNavButtonsProps) => {
  const lang = useLang();

  const rawHref = `/${lang}/modules?module=${moduleUid || ""}`;
  const fixedHref = fixHref(rawHref);

  const emailHref = global?.email ? `mailto:${global.email}` : null;

  return (
    <div className="flex flex-wrap gap-4">
      <FixedPrismicLink
        link={fixedHref}
        className="btn p-0 py-3 btn-secondary grow"
      >
        {global.back_to_modules || "Back to Modules"}
      </FixedPrismicLink>

      {contactUrl ? (
        <FixedPrismicLink
          link={contactUrl}
          className="btn p-0 py-3 btn-outline-secondary grow"
        >
          {global.need_help || "Need Help?"}
        </FixedPrismicLink>
      ) : emailHref ? (
        <a href={emailHref} className="btn p-0 py-3 btn-outline-secondary grow">
          {global.need_help || "Need Help?"}
        </a>
      ) : null}
    </div>
  );
};
