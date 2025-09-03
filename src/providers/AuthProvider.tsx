"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const DEV_MODE = process.env.NEXT_PUBLIC_ENABLE_DEV_MODE === "true";
const LOGIN_URL = process.env.NEXT_PUBLIC_LOGIN_URL || "/login";
const IS_PROD = process.env.NODE_ENV === "production";
const SUBPATH = process.env.NEXT_PUBLIC_SUBPATH_NAME || "";

type AuthCtx = { userId: string | null; userType: string | null };
const AuthContext = createContext<AuthCtx>({ userId: null, userType: null });

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const router = useRouter();

  const getCallbackPath = () =>
    `/${SUBPATH ? `${SUBPATH}/` : ""}auth/callback`;

  useEffect(() => {
    const url = new URL(window.location.href);
    const origin = window.location.origin;
    const token = url.searchParams.get("token");

    const computeNext = (u: URL) => {
      const cleaned = new URL(u.href);
      cleaned.searchParams.delete("token");
      return cleaned.pathname + (cleaned.search || "") + (cleaned.hash || "");
    };
    const next = computeNext(url);

    if (token) {
      localStorage.setItem("originalUrl", next);
      router.replace(
        `${origin}${getCallbackPath()}?token=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`
      );
      return;
    }

    const storedUserId = localStorage.getItem("user_id");
    const storedUserType = localStorage.getItem("user_type");

    if ((storedUserId && !storedUserType) || (!storedUserId && storedUserType)) {
      localStorage.removeItem("user_id");
      localStorage.removeItem("user_type");
    }

    if (storedUserId && storedUserType) {
      setUserId(storedUserId);
      setUserType(storedUserType);
      return;
    }

    localStorage.setItem("originalUrl", next);

    const callbackWithNext = `${origin}${getCallbackPath()}?next=${encodeURIComponent(next)}`;

    if (DEV_MODE) {
      const devToken = process.env.NEXT_PUBLIC_DEV_TOKEN ?? "";
      router.replace(`${callbackWithNext}&token=${encodeURIComponent(devToken)}`);
    } else {
      router.replace(`${LOGIN_URL}?redirect=${encodeURIComponent(callbackWithNext)}`);
    }
  }, [router]);

  const value = useMemo(() => ({ userId, userType }), [userId, userType]);

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
