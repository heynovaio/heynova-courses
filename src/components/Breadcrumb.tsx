"use client";
import { PrismicDocument } from "@prismicio/client";
import { PrismicLink } from "@prismicio/react";
import Link from "next/link";

type BreadcrumbLink = {
  href?: PrismicDocument;
  label: string;
}
export interface BreadcrumbProps {
  links: BreadcrumbLink[];
}

export const Breadcrumb = ({
  links
}: BreadcrumbProps) => {
  return (
    <nav aria-label="Breadcrumb" className="print:hidden">
      <a href="https://sessions.connectednorth.org/cn/dashboard" className="underlined-link-dark">
        CN Portal
      </a>
      <span> / </span>
      <Link href="/" className="underlined-link-dark"> Teacher Orientation</Link>
      <span> / </span>
      {links.map((link, index) => (
        <>
          <PrismicLink document={link.href
          } className="underlined-link-dark">{link.label}</PrismicLink>
          {index < links.length - 1 && <span> / </span>}
        </>
      ))}  
    </nav>
  );
};
