"use client";
import Link from "next/link";
import { Fragment } from "react";

type BreadcrumbLink = {
  href?: string;
  label: string;
};
export interface BreadcrumbProps {
  links?: BreadcrumbLink[];
}

export const Breadcrumb = ({ links }: BreadcrumbProps) => {
  return (
    <nav aria-label="Breadcrumb" className="print:hidden">
      <a
        href="https://sessions.connectednorth.org/cn/dashboard"
        className="underlined-link-dark"
      >
        CN Portal
      </a>
      <span> / </span>
      <Link href="/" className="underlined-link-dark">
        {" "}
        Teacher Orientation
      </Link>
      <span> / </span>
      {links?.map((link, index) => (
        <Fragment key={index}>
          {link.href ? (
            <Link href={link.href} className="underlined-link-dark">
              {link.label}
            </Link>
          ) : (
            <span className="font-bold">{link.label}</span>
          )}
          {index < links.length - 1 && <span> / </span>}
        </Fragment>
      ))}
    </nav>
  );
};
