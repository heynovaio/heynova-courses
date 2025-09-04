"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function isSafeRelativePath(path: string | null | undefined) {
  if (!path) return false;
  try {
    new URL(path);
    return false;
  } catch {
    return path.startsWith("/") || path.startsWith("#") || path.startsWith("?");
  }
}

function peelTokenFromNext(nextRaw: string | null) {
  if (!nextRaw) return { next: null as string | null, token: null as string | null };
  try {
    const u = new URL(nextRaw, window.location.origin);
    const t = u.searchParams.get("token");
    if (!t) return { next: nextRaw, token: null };
    u.searchParams.delete("token");
    const cleanedNext = u.pathname + (u.search || "") + (u.hash || "");
    return { next: cleanedNext, token: t };
  } catch {
    return { next: nextRaw, token: null };
  }
}

export default function AuthCallback() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <AuthCallbackContent />
    </Suspense>
  );
}

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let token = searchParams.get("token");
    let next =
      searchParams.get("next") ||
      localStorage.getItem("originalUrl") ||
      "/";

    if (!token) {
      const peeled = peelTokenFromNext(next);
      if (peeled.token) {
        token = peeled.token;
        next = peeled.next || "/";
      }
    }

    if (!token) {
      const external = buildExternalLoginRedirect(next);
      window.location.href = external;
      return;
    }

    const complete = (userId: string, userType: string) => {
      localStorage.setItem("user_id", userId);
      localStorage.setItem("user_type", userType);

      const cleaned = new URL(window.location.href);
      cleaned.searchParams.delete("token");
      cleaned.searchParams.delete("next");
      window.history.replaceState(
        {},
        "",
        cleaned.pathname + (cleaned.search || "") + (cleaned.hash || "")
      );

      const fallback = localStorage.getItem("originalUrl") || "/";
      const dest =
        (isSafeRelativePath(next) && next) ||
        (isSafeRelativePath(fallback) && fallback) ||
        "/";
      router.replace(dest);
    };

    const isDevMode = process.env.NEXT_PUBLIC_ENABLE_DEV_MODE === "true";
    if (isDevMode && token === process.env.NEXT_PUBLIC_DEV_TOKEN) {
      complete(
        process.env.NEXT_PUBLIC_DEV_USER_ID || "recm6M3Q4p5nenI7Z",
        process.env.NEXT_PUBLIC_DEV_USER_TABLE || "teacher"
      );
      setLoading(false);
      return;
    }

    const subpath = process.env.NEXT_PUBLIC_SUBPATH_NAME || "";
    const apiPath = `${subpath ? `/${subpath}` : ""}/api/auth/verify`;
    const url = `${window.location.origin}${apiPath}`;

    fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })
      .then(async (res) => {
        const data = await res.json();
        if (data?.valid && data?.user?.user_id && data?.user?.table) {
          complete(data.user.user_id, data.user.table);
        } else {
          window.location.href = buildExternalLoginRedirect(next);
        }
      })
      .catch(() => {
        window.location.href = buildExternalLoginRedirect(next);
      })
      .finally(() => setLoading(false));
  }, [router, searchParams]);

  return loading ? <p>Authenticating...</p> : null;
}

function buildExternalLoginRedirect(next: string) {
  const loginAbs = process.env.NEXT_PUBLIC_LOGIN_URL;
  const callbackAbs = `${window.location.origin}/auth/callback`;

  if (!loginAbs) {
    console.error("Missing NEXT_PUBLIC_LOGIN_URL for external auth.");
    return "/";
  }

  const u = new URL(loginAbs);
  u.searchParams.set("redirect", callbackAbs);
  u.searchParams.set("next", next);
  return u.toString();
}
