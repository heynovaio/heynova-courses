"use client";

import { Suspense, useEffect } from "react";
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

  useEffect(() => {
    const userId = searchParams.get("user_id");

    if (userId) {
      // 🔹 Store user_id in sessionStorage (for client-side access)
      sessionStorage.setItem("user_id", userId);

      // 🔹 Redirect to home (localhost:3000 during dev)
      router.replace("/");
    } else {
      // 🔹 If no user_id, redirect back to login
      console.log("no user: would redirect here");
    }
  }, []);

  return <p>Authenticating...</p>;
}
