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

    // 🔹 Development Mode
    const isDevMode = process.env.NEXT_PUBLIC_ENABLE_DEV_MODE === "true";
    if (isDevMode && token === process.env.NEXT_PUBLIC_DEV_TOKEN) {
      console.log("Development mode enabled: Using test values");
      sessionStorage.setItem(
        "user_id",
        process.env.NEXT_PUBLIC_DEV_USER_ID || "recm6M3Q4p5nenI7Z",
      );
      sessionStorage.setItem(
        "user_type",
        process.env.NEXT_PUBLIC_DEV_USER_TABLE || "Teacher",
      );
      return router.replace("/");
    }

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
          sessionStorage.setItem("user_id", data.user.user_id);
          sessionStorage.setItem("user_type", data.user.user_type);
          router.replace("/");
        } else {
          console.error("Invalid token:", data.error);
          //router.replace("/login");
        }
      })
      .catch((error) => {
        console.error("Error verifying token:", error);
        //router.replace("/login");
      })
      .finally(() => setLoading(false));
  }, []);

  return loading ? <p>Authenticating...</p> : null;
}
