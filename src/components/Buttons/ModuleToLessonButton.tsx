import Link from "next/link";
import React from "react";
import { fixHref } from "@/utils/fixHref";
import { GlobalsDocumentData } from "../../../prismicio-types";

interface ModuleToLessonButtonProps {
  buttonState: "completed" | "notStarted" | "incomplete" | "default";
  global: GlobalsDocumentData;
  incompleteLessonUrl?: string | null;
  firstLessonUrl?: string | null;
}

export const ModuleToLessonButton = ({
  buttonState = "default",
  global,
  incompleteLessonUrl,
  firstLessonUrl,
}: ModuleToLessonButtonProps) => {
  const buttonTypes = {
    completed: {
      label: global.return_to_start || "Return to Start",
      href: () => firstLessonUrl || "#",
      className: "btn btn-outline my-7",
    },
    notStarted: {
      label: global.start_lesson || "Start Lesson",
      href: () => firstLessonUrl || "#",
      className: "btn btn-secondary my-7",
    },
    incomplete: {
      label: global.continue_lesson || "Continue Lesson",
      href: () => incompleteLessonUrl || "#",
      className: "btn btn-primary my-7",
    },
    default: {
      label: global.continue_to_lesson || "Continue to Lesson",
      href: () => "#",
      className: "btn btn-primary my-7",
    },
  };

  const { label, href, className } = buttonTypes[buttonState];

  const finalHref = fixHref(href());

  return (
    <Link href={finalHref} className={className}>
      {label}
    </Link>
  );
};
