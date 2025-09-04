export const SUBPATH = process.env.NEXT_PUBLIC_SUBPATH_NAME || "";
export const LOGIN_URL = process.env.NEXT_PUBLIC_LOGIN_URL || "";

export const DEV_MODE  = process.env.NEXT_PUBLIC_ENABLE_DEV_MODE === "true";
export const DEV_TOKEN = process.env.NEXT_PUBLIC_DEV_TOKEN || "";
export const DEV_USER_ID   = process.env.NEXT_PUBLIC_DEV_USER_ID || "";
export const DEV_USER_TYPE = process.env.NEXT_PUBLIC_DEV_USER_TYPE || "";

export function getCallbackPath(): string {
  const base = SUBPATH ? `/${SUBPATH}/` : "/";
  return `${base}auth/callback/`.replace(/\/{2,}/g, "/");
}

export function getCallbackAbs(): string {
  return `${window.location.origin}${getCallbackPath()}`;
}

export function normalizePath(path: string): string {
  if (!path) return "/";
  if (path.startsWith("?") || path.startsWith("#")) return path;
  const m = path.match(/^([^?#]*)(.*)$/);
  const pathname = (m?.[1] ?? "/") || "/";
  const tail = m?.[2] ?? "";
  const withSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return `${withSlash}${tail}`.replace(/\/{2,}/g, "/");
}

export function isSafeRelativePath(path: string | null | undefined): boolean {
  if (!path) return false;
  try { new URL(path); return false; } catch { }
  return path.startsWith("/") || path.startsWith("#") || path.startsWith("?");
}

export function getVerifyApiUrl(): string {
  const base = SUBPATH ? `/${SUBPATH}/` : "/";
  const path = `${base}api/auth/verify/`.replace(/\/{2,}/g, "/");
  return `${window.location.origin}${path}`;
}

export function computeNormalizedNextFromHere(): string {
  const u = new URL(window.location.href);
  u.searchParams.delete("token");
  return normalizePath(u.pathname + (u.search || "") + (u.hash || ""));
}

export function isOnCallbackPage(): boolean {
  const here = new URL(window.location.href);
  return normalizePath(here.pathname) === normalizePath(getCallbackPath());
}

export function buildExternalLoginRedirect(next: string): string {
  if (!LOGIN_URL) {
    console.error("Missing NEXT_PUBLIC_LOGIN_URL for external auth.");
    return "/";
  }
  const target = new URL(LOGIN_URL);
  target.searchParams.set("redirect", getCallbackAbs());
  target.searchParams.set("next", next);
  return target.toString();
}

function safeDecode(s: string): string {
  try { return decodeURIComponent(s); } catch { return s; }
}

export function extractTokenFromCurrentUrl(): { token: string | null; repairedParams?: URLSearchParams } {
  const here = new URL(window.location.href);

  const direct = here.searchParams.get("token");
  if (direct) return { token: direct };

  const params = new URLSearchParams(here.search);
  let rescuedToken: string | null = null;
  let repaired: URLSearchParams | undefined;

  for (const [k, v] of params.entries()) {
    const decoded = safeDecode(v);
    const m = decoded.match(/(?:\?|\&)(token)=([^&#]+)/i);
    if (m) {
      rescuedToken = m[2];
      const fixedVal = decoded.split(/\?(?=token=)|\&(?!.*\btoken=)/)[0];
      if (fixedVal !== decoded) {
        if (!repaired) repaired = new URLSearchParams(params.toString());
        repaired.set(k, fixedVal);
      }
      break;
    }
  }

  if (!rescuedToken) {
    const raw = window.location.href;
    const enc1 = raw.match(/%3Ftoken%3D([^&#]+)/i);
    const enc2 = raw.match(/%26token%3D([^&#]+)/i);
    const m = enc1 || enc2;
    if (m) rescuedToken = decodeURIComponent(m[1]);
  }

  return { token: rescuedToken, repairedParams: repaired };
}

export function peelTokenFromNext(nextRaw: string | null) {
  if (!nextRaw) return { next: null as string | null, token: null as string | null };
  try {
    const u = new URL(nextRaw, window.location.origin);
    const t = u.searchParams.get("token");
    if (!t) return { next: normalizePath(nextRaw), token: null };
    u.searchParams.delete("token");
    const cleanedNext = normalizePath(u.pathname + (u.search || "") + (u.hash || ""));
    return { next: cleanedNext, token: t };
  } catch {
    return { next: normalizePath(nextRaw), token: null };
  }
}

export function cleanTokenArtifactsFromUrl(): void {
  if (isOnCallbackPage()) return;

  const here = new URL(window.location.href);
  const params = new URLSearchParams(here.search);
  let mutated = false;

  if (params.has("token")) { params.delete("token"); mutated = true; }

  for (const [k, v] of params.entries()) {
    const decoded = safeDecode(v);
    if (decoded.includes("?token=") || decoded.includes("&token=")) {
      const fixedVal = decoded.split(/\?(?=token=)|\&(?!.*\btoken=)/)[0];
      if (fixedVal !== decoded) { params.set(k, fixedVal); mutated = true; }
    }
  }

  if (mutated) {
    const newPath = normalizePath(
      here.pathname + (params.toString() ? `?${params.toString()}` : "") + (here.hash || "")
    );
    window.history.replaceState({}, "", newPath);
  }
}
