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

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      console.log("No token found: redirecting to login");
      return router.replace("/login");
    }

    const isDevMode = process.env.NEXT_PUBLIC_ENABLE_DEV_MODE === "true";
    if (isDevMode && token === process.env.NEXT_PUBLIC_DEV_TOKEN) {
      console.log("Development mode enabled: Using test values");
      localStorage.setItem(
        "user_id",
        process.env.NEXT_PUBLIC_DEV_USER_ID || "recm6M3Q4p5nenI7Z"
      );
      localStorage.setItem(
        "user_type",
        process.env.NEXT_PUBLIC_DEV_USER_TABLE || "teacher"
      );
      redirectToOriginalOrFallback();
      return;
    }

    if (process.env.NODE_ENV === "development") {
      const subpath = process.env.NEXT_PUBLIC_SUBPATH_NAME || "";
      const apiPath = `${subpath ? `/${subpath}` : ""}/api/auth/verify`;

      fetch(`${window.location.origin}${apiPath}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.valid) {
            localStorage.setItem("user_id", data.user.user_id);
            localStorage.setItem("user_type", data.user.table);
            redirectToOriginalOrFallback();
          } else {
            console.error("Invalid token:", data.error);
          }
        })
        .catch((error) => {
          console.error("Error verifying token:", error);
        })
        .finally(() => setLoading(false));
    } else {
      fetch("/api/auth/verify", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.valid) {
            localStorage.setItem("user_id", data.user.user_id);
            localStorage.setItem("user_type", data.user.table);
            redirectToOriginalOrFallback();
          } else {
            console.error("Invalid token:", data.error);
          }
        })
        .catch((error) => {
          console.error("Error verifying token:", error);
        })
        .finally(() => setLoading(false));
    }
  }, [router, searchParams]);

  const redirectToOriginalOrFallback = () => {
    const originalUrl = localStorage.getItem("originalUrl");
    if (originalUrl) {
      router.replace(originalUrl);
    } else {
      router.replace("/");
    }
  };

  return loading ? <p>Authenticating...</p> : null;
}
