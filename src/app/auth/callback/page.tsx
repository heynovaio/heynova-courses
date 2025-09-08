"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DEV_MODE,
  DEV_TOKEN,
  DEV_USER_ID,
  DEV_USER_TYPE,
  buildExternalLoginRedirect,
  normalizePath,
  isSafeRelativePath,
  computeNormalizedNextFromHere,
  getVerifyApiUrl,
} from "@/utils/auth-routing";

export default function AuthCallback() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Inner />
    </Suspense>
  );
}

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    (async () => {
      let next = normalizePath(
        sp.get("next") ||
          localStorage.getItem("originalUrl") ||
          computeNormalizedNextFromHere() ||
          "/"
      );

      const token = sp.get("token");

      const gotoNext = () => {
        const fallback = normalizePath(localStorage.getItem("originalUrl") || "/");
        const dest =
          (isSafeRelativePath(next) && next) ||
          (isSafeRelativePath(fallback) && fallback) ||
          "/";
        router.replace(dest);
      };

      if (!token) {
        window.location.href = buildExternalLoginRedirect(next);
        return;
      }

      if (DEV_MODE && DEV_TOKEN && token === DEV_TOKEN) {
        const uid = DEV_USER_ID || "recmockUser123";
        const utype = DEV_USER_TYPE || "teacher";
        const savedId = localStorage.getItem("user_id");
        const savedType = localStorage.getItem("user_type");
        if (!savedId || !savedType || savedId !== uid || savedType !== utype) {
          localStorage.setItem("user_id", uid);
          localStorage.setItem("user_type", utype);
        }
        gotoNext();
        return;
      }

      try {
        const res = await fetch(getVerifyApiUrl(), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await res.json().catch(() => ({} as any));
        const tokUserId: string | undefined = data?.user?.user_id;
        const tokUserType: string | undefined = data?.user?.table || data?.user?.user_type;
        const valid = Boolean(data?.valid && tokUserId && tokUserType);

        if (!valid) {
          const savedId = localStorage.getItem("user_id");
          const savedType = localStorage.getItem("user_type");
          if (savedId && savedType) {
            gotoNext();
            return;
          }
          window.location.href = buildExternalLoginRedirect(next);
          return;
        }

        const savedId = localStorage.getItem("user_id");
        const savedType = localStorage.getItem("user_type");
        if (!savedId || !savedType || savedId !== tokUserId || savedType !== tokUserType) {
          localStorage.setItem("user_id", tokUserId!);
          localStorage.setItem("user_type", tokUserType!);
        }
        gotoNext();
      } catch {
        const savedId = localStorage.getItem("user_id");
        const savedType = localStorage.getItem("user_type");
        if (savedId && savedType) {
          gotoNext();
          return;
        }
        window.location.href = buildExternalLoginRedirect(next);
      }
    })();
  }, [router, sp]);

  return <p>Authenticating…</p>;
}
