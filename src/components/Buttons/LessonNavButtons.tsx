"use client";

import Link from "next/link";
import React, { useEffect } from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { fixHref } from "@/utils/fixHref";

interface LessonNavButtonsProps {
  moduleUid: string | undefined;
  global: GlobalsDocumentData;
}

export const LessonNavButtons = ({
  moduleUid,
  global,
}: LessonNavButtonsProps) => {
  const rawHref = `/modules?module=${moduleUid || ""}`;
  const fixedHref = fixHref(rawHref);

  return (
    <div className="flex flex-wrap gap-4">
      <Link href={fixedHref} className="btn p-0 py-3 btn-secondary grow">
        {global.back_to_modules || "Back to Modules"}
      </Link>

      <Link href="#" className="btn p-0 py-3 btn-outline-secondary grow">
        {global.need_help || "Need Help?"}
      </Link>
    </div>
  );
};
