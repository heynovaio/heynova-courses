import { NextRequest, NextResponse } from "next/server";
import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { fullLangList } from "./constants/languages";

const defaultLocale = "en";
const locales = Object.keys(fullLangList);

function getLocale(request: NextRequest) {
  const acceptedLanguage = request.headers.get("accept-language") ?? undefined;
  const headers = { "accept-language": acceptedLanguage };
  const languages = new Negotiator({ headers }).languages();
  return match(languages, locales, defaultLocale);
}

function normalizePath(path: string) {
  if (path !== "/" && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const pathname = url.pathname;

  if (url.searchParams.has("token")) {
    const missingLocale = locales.every(
      (loc) => !pathname.startsWith(`/${loc}/`) && pathname !== `/${loc}`
    );

    if (missingLocale) {
      const locale = getLocale(request);

      const strippedPathname = locales.reduce((path, loc) => {
        if (path.startsWith(`/${loc}/`)) return path.slice(loc.length + 1);
        if (path === `/${loc}`) return "/";
        return path;
      }, pathname);

      const dest = url.clone();
      dest.pathname = normalizePath(`/${locale}${normalizePath(strippedPathname)}`);
      return NextResponse.redirect(dest);
    }

    return NextResponse.next();
  }

  const pathnameIsMissingLocale = locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  if (pathnameIsMissingLocale) {
    const locale = getLocale(request);

    const strippedPathname = locales.reduce((path, locale) => {
      if (path.startsWith(`/${locale}/`)) return path.slice(locale.length + 1);
      if (path === `/${locale}`) return "/";
      return path;
    }, pathname);

    const clone = url.clone();
    clone.pathname = `/${locale}${strippedPathname}`;
    return NextResponse.redirect(clone);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|assets|slice-simulator|auth/.*|.*\\..*|_next).*)"],
};
