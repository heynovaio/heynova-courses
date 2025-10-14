"use client";

import { useLang } from "@/utils/getLang";
import { Fragment } from "react";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";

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
        className="underlined-link-dark text-[#0d1120]"
      >
        Connected North
      </a>
      <span> / </span>

      <FixedPrismicLink
        link={`/${lang}`}
        className="underlined-link-dark text-[#0d1120]"
      >
        {process.env.NEXT_PUBLIC_CLIENT_NAME}
      </FixedPrismicLink>

      <span> / </span>

      {links?.map((link, index) => (
        <Fragment key={index}>
          {link.href ? (
            <FixedPrismicLink
              link={`/${lang}${link.href}`}
              className="underlined-link-dark text-[#0d1120]"
            >
              {link.label}
            </FixedPrismicLink>
          ) : (
            <span className="font-bold">{link.label}</span>
          )}
          {index < links.length - 1 && <span> / </span>}
        </Fragment>
      ))}
    </nav>
  );
};
