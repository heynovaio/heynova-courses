"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const Breadcrumb = () => {
  const pathName = usePathname();
  const pathSegments = pathName.split("/").filter(Boolean).slice(1);

  return (
    <nav aria-label="Breadcrumb" className="print:hidden">
      <Link href="https://sessions.connectednorth.org/cn/dashboard">
        CN Portal{" "}
      </Link>
      <span> / </span>
      <Link href="/"> Teacher Orientation</Link>
      {pathSegments.map((segment, index) => {
        const isLast = index === pathSegments.length - 1;
        const href = `/${pathSegments.slice(0, index + 1).join("/")}`;
        return (
          <span key={href}>
            {" / "}
            <Link className={isLast ? "font-bold" : ""} href={href}>
              {decodeURIComponent(segment)}
            </Link>
          </span>
        );
      })}
    </nav>
  );
};
