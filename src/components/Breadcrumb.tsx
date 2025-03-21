"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface BreadcrumbProps {
  moduleTitle: string | undefined;
  lessonTitle?: string | undefined;
  moduleUid: string | undefined;
}

export const Breadcrumb = ({
  moduleTitle,
  lessonTitle,
  moduleUid,
}: BreadcrumbProps) => {
  const pathName = usePathname();
  const pathSegments = pathName.split("/").filter(Boolean).slice(1);

  return (
    <nav aria-label="Breadcrumb" className="print:hidden">
      <Link href="https://sessions.connectednorth.org/cn/dashboard" className="underlined-link-dark">
        CN Portal
      </Link>
      <span> / </span>
      <Link href="/" className="underlined-link-dark"> Teacher Orientation</Link>
      <span> / </span>
      {moduleTitle && (
        <Link
          href={`/modules?module=${moduleUid}`}
          className="last:font-bold last:no-underline underlined-link-dark"
        >
          Modules - {moduleTitle}
        </Link>
      )}
      {lessonTitle && (
        <>
          <span> / </span>
          <Link
            href="#"
            className="last:font-bold last:no-underline underlined-link-dark"
          >
            {lessonTitle}
          </Link>
        </>
      )}
    </nav>
  );
};
