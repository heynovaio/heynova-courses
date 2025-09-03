"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AuthCallback() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <AuthCallbackContent />
    </Suspense>
  );
}

function isSafeRelativePath(path: string | null | undefined) {
  if (!path) return false;
  try {
    new URL(path);
    return false;
  } catch {
    return path.startsWith("/") || path.startsWith("#") || path.startsWith("?");
  }
}

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = searchParams.get("token");
    const next = searchParams.get("next");

    if (!token) {
      router.replace("/login");
      return;
    }

    const complete = (userId: string, userType: string) => {
      localStorage.setItem("user_id", userId);
      localStorage.setItem("user_type", userType);

      const cleaned = new URL(window.location.href);
      cleaned.searchParams.delete("token");
      cleaned.searchParams.delete("next");
      window.history.replaceState({}, "", cleaned.pathname + cleaned.search + cleaned.hash);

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
        if (data.valid) {
          complete(data.user.user_id, data.user.table);
        } else {
          console.error("Invalid token:", data.error);
          router.replace("/login");
        }
      })
      .catch((err) => {
        console.error("Error verifying token:", err);
        router.replace("/login");
      })
      .finally(() => setLoading(false));
  }, [router, searchParams]);

  return loading ? <p>Authenticating...</p> : null;
}
