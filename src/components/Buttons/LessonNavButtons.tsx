import Link from "next/link";
import React from "react";

interface LessonNavButtonsProps {
  moduleUid: string | undefined;
}

// TODO: Add labels to Prismic
export const LessonNavButtons = ({ moduleUid }: LessonNavButtonsProps) => {
  return (
    <div className="flex flex-wrap gap-4">
      <Link
        href={`/modules?module=${moduleUid}`}
        className="btn p-0 py-3 btn-secondary grow"
      >
        Back to Modules
      </Link>
      <Link href="#" className="btn p-0 py-3 btn-outline-secondary grow">
        Need Help?
      </Link>
    </div>
  );
};
