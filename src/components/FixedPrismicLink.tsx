"use client";

import Link from "next/link";
import { asLink, isFilled } from "@prismicio/helpers";
import { LinkField, PrismicDocument } from "@prismicio/types";
import { ReactNode, AnchorHTMLAttributes } from "react";
import { fixHref } from "@/utils/fixHref";

interface FixedPrismicLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement> {
  document?: PrismicDocument | null;
  link?: string | LinkField;
  children?: ReactNode;
  className?: string;
}

function normalizeUrl(raw: string): string {
  const cleaned = raw.trim();

  // If it's missing http(s) and looks like a domain, add https://
  if (
    cleaned &&
    !/^https?:\/\//i.test(cleaned) &&
    /^[\w.-]+\.[a-z]{2,}/i.test(cleaned)
  ) {
    return `https://${cleaned}`;
  }

  return cleaned;
}

export const FixedPrismicLink = ({
  document,
  link,
  children,
  className,
  ...rest
}: FixedPrismicLinkProps) => {
  const rawHref =
    typeof link === "string"
      ? link
      : link && isFilled.link(link)
        ? (asLink(link) ?? "#")
        : document
          ? (asLink(document) ?? "#")
          : "#";

  const normalized = normalizeUrl(rawHref);
  const patchedHref = fixHref(normalized);

  return (
    <Link href={patchedHref} className={className} {...rest}>
      {children}
    </Link>
  );
};
