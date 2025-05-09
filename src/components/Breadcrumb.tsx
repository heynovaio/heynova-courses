"use client";
import { useLang } from "@/utils/getLang";
import { PrismicNextLink } from "@prismicio/next";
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
  return (
    <nav aria-label="Breadcrumb" className="print:hidden">
      <a
        href="https://sessions.connectednorth.org/cn/dashboard"
        className="underlined-link-dark"
      >
        Connected North
      </a>
      <span> / </span>
      <PrismicNextLink href={`/${lang}`} className="underlined-link-dark">
        {" "}
        {process.env.NEXT_PUBLIC_CLIENT_NAME}{" "}
      </PrismicNextLink>
      <span> / </span>
      {links?.map((link, index) => (
        <Fragment key={index}>
          {link.href ? (
            <PrismicNextLink
              href={`/${lang}${link.href}`}
              hrefLang={lang}
              className="underlined-link-dark"
            >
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
