import Link from "next/link";
import React from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { fixHref } from "@/utils/fixHref";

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
  const rawHref = `/modules?module=${moduleUid || ""}`;
  const fixedHref = fixHref(rawHref);

  const emailHref = global?.email ? `mailto:${global.email}` : null;

  return (
    <div className="flex flex-wrap gap-4">
      <Link href={fixedHref} className="btn p-0 py-3 btn-secondary grow">
        {global.back_to_modules || "Back to Modules"}
      </Link>

      {contactUrl ? (
        <Link
          href={fixHref(contactUrl)}
          className="btn p-0 py-3 btn-outline-secondary grow"
        >
          {global.need_help || "Need Help?"}
        </Link>
      ) : emailHref ? (
        <a href={emailHref} className="btn p-0 py-3 btn-outline-secondary grow">
          {global.need_help || "Need Help?"}
        </a>
      ) : null}
    </div>
  );
};
