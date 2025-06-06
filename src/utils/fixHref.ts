export function fixHref(href: string): string {
  if (process.env.NODE_ENV === "development") {
    return ensureTrailingSlash(href);
  }

  if (!href.startsWith("/")) return ensureTrailingSlash(href);

  const hostname =
    typeof window !== "undefined" ? window.location.hostname : null;

  const subpath =
    typeof window !== "undefined"
      ? localStorage.getItem("activeSubpath")
      : null;

  const isCustomSubdomain = hostname && /^[a-z0-9-]+--/.test(hostname);

  if (!subpath || isCustomSubdomain) {
    return ensureTrailingSlash(href);
  }

  const pathSegments = href.split("/").filter(Boolean);
  if (pathSegments.length === 0) return ensureTrailingSlash(href);

  const [first, second] = pathSegments;
  const isLang = /^[a-z]{2}-[a-z]{2}$/i.test(first);
  const hasSubpath = pathSegments.includes(subpath);

  if (
    (isLang && second === subpath) ||
    (first === subpath && isLang) ||
    hasSubpath
  ) {
    return ensureTrailingSlash(href);
  }

  if (isLang) {
    const rest = pathSegments.slice(1).join("/");
    return ensureTrailingSlash(`/${first}/${subpath}/${rest}`);
  }

  return ensureTrailingSlash(`/${subpath}/${href.replace(/^\//, "")}`);
}

function ensureTrailingSlash(url: string): string {
  if (url.includes("?") || url.includes("#")) return url;
  return url.endsWith("/") ? url : `${url}/`;
}
