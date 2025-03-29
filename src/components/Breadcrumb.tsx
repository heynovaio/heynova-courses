"use client";
import { useLang } from "@/utils/getLang";
import { PrismicNextLink } from "@prismicio/next";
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
  const lang = useLang();
  console.log('lang', lang);
  return (
    <nav aria-label="Breadcrumb" className="print:hidden">
      <a
        href="https://sessions.connectednorth.org/cn/dashboard"
        className="underlined-link-dark"
      >
        CN Portal
      </a>
      <span> / </span>
      <PrismicNextLink href={`/${lang}`} className="underlined-link-dark">
        {" "}
        Teacher Orientation
      </PrismicNextLink>
      <span> / </span>
      {links?.map((link, index) => (
        <Fragment key={index}>
          {link.href ? (
            <PrismicNextLink href={`/${lang}${link.href}`} hrefLang={lang} className="underlined-link-dark">
              {link.label}
            </PrismicNextLink>
          ) : (
            <span className="font-bold">{link.label}</span>
          )}
          {index < links.length - 1 && <span> / </span>}
        </Fragment>
      ))}
    </nav>
  );
};
