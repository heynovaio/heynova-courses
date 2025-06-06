"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const DEV_MODE = process.env.NEXT_PUBLIC_ENABLE_DEV_MODE === "true";
const LOGIN_URL = process.env.NEXT_PUBLIC_LOGIN_URL || "/login";
const IS_PROD = process.env.NODE_ENV === "production";

const AuthContext = createContext<{
  userId: string | null;
  userType: string | null;
}>({
  userId: null,
  userType: null,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const storedUserId = localStorage.getItem("user_id");
    const storedUserType = localStorage.getItem("user_type");

    if (storedUserId && storedUserType) {
      setUserId(storedUserId);
      setUserType(storedUserType);
    } else {
      localStorage.setItem("originalUrl", window.location.href);

      if (DEV_MODE) {
        router.replace(
          `${window.location.origin}/auth/callback?token=${process.env.NEXT_PUBLIC_DEV_TOKEN}`
        );
      } else if (!IS_PROD) {
        router.replace(
          `${LOGIN_URL}?redirect=${window.location.origin}/${process.env.NEXT_PUBLIC_SUBPATH_NAME}/auth/callback`
        );
      } else {
        const callbackPath = getCallbackPath();
        router.replace(
          `${LOGIN_URL}?redirect=${window.location.origin}${callbackPath}`
        );
      }
    }
  }, [router]);

  const getCallbackPath = (): string => {
    return "/auth/callback";
  };

  return (
    <AuthContext.Provider value={{ userId, userType }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
