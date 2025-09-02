import { fullLangList } from "../constants/languages";

const LANGUAGE_CODES = Object.keys(fullLangList);

export function fixHref(href: string): string {
  if (/^https?:\/\//.test(href)) return ensureTrailingSlash(href);

  if (process.env.NODE_ENV === "development") {
    return ensureTrailingSlash(href.startsWith("/") ? href : `/${href}`);
  }

  if (!href) return "/";

  const hostname =
    typeof window !== "undefined" ? window.location.hostname : null;
  const subpath =
    typeof window !== "undefined"
      ? localStorage.getItem("activeSubpath")
      : null;

  const isCustomSubdomain = hostname && /^[a-z0-9-]+--/.test(hostname);

  if (!subpath || isCustomSubdomain) {
    return ensureTrailingSlash(href.startsWith("/") ? href : `/${href}`);
  }

  const segments = href.split("/").filter(Boolean);
  const first = segments[0];
  const second = segments[1];

  const isLang = LANGUAGE_CODES.includes(first);

  // Already has [lang] + [subpath]
  if (isLang && second === subpath) {
    return ensureTrailingSlash(`/${segments.join("/")}`);
  }

  // Already has subpath directly
  if (segments[0] === subpath) {
    return ensureTrailingSlash(`/${segments.join("/")}`);
  }

  // Already has subpath anywhere? (extra safety)
  if (segments.includes(subpath)) {
    return ensureTrailingSlash(`/${segments.join("/")}`);
  }

  // Already has [lang], but NO SUBPATH. Add subpath in return
  if (isLang && second !== subpath) {
    const path = [segments[0], subpath, ...segments.slice(1)]
      .filter(Boolean) // removes null/undefined if subpath isn't set
      .join("/");

    return ensureTrailingSlash(`/${path}`);
  }

  // Insert at root
  return ensureTrailingSlash(`/${subpath}/${segments.join("/")}`);
}

function ensureTrailingSlash(url: string): string {
  if (url.includes("?") || url.includes("#")) return url;

  // If it already ends with "/", leave it
  if (url.endsWith("/")) return url;

  // If it looks like a file (has an extension), leave it
  const lastSegment = url.split("/").pop() || "";
  if (lastSegment.includes(".")) return url;

  // Otherwise, add a slash
  return `${url}/`;
}
