import Link from "next/link";
import React from "react";
import { fixHref } from "@/utils/fixHref";

interface ModuleToLessonButtonProps {
  buttonState: "completed" | "notStarted" | "incomplete" | "default";
  incompleteLessonUrl?: string | null;
  firstLessonUrl?: string | null;
}

export const ModuleToLessonButton = ({
  buttonState = "default",
  incompleteLessonUrl,
  firstLessonUrl,
}: ModuleToLessonButtonProps) => {
  const buttonTypes = {
    completed: {
      label: "Return to Start",
      href: () => firstLessonUrl || "#",
      className: "btn btn-outline my-7",
    },
    notStarted: {
      label: "Start Lesson",
      href: () => firstLessonUrl || "#",
      className: "btn btn-secondary my-7",
    },
    incomplete: {
      label: "Continue Lesson",
      href: () => incompleteLessonUrl || "#",
      className: "btn btn-primary my-7",
    },
    default: {
      label: "Continue to Lesson",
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
