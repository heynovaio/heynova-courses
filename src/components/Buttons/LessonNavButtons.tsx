import Link from "next/link";
import React from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";

interface LessonNavButtonsProps {
  moduleUid: string | undefined;
  global: GlobalsDocumentData;
}

export const LessonNavButtons = ({ moduleUid, global }: LessonNavButtonsProps) => {
  return (
    <div className="flex flex-wrap gap-4">
      <Link
        href={`/modules?module=${moduleUid}`}
        className="btn p-0 py-3 btn-secondary grow"
      >
        {global.back_to_modules || "Back to Modules"}
      </Link>
      <Link href="#" className="btn p-0 py-3 btn-outline-secondary grow">
        {global.need_help || "Need Help?"}
      </Link>
    </div>
  );
};
