"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const DEV_MODE = process.env.NEXT_PUBLIC_ENABLE_DEV_MODE === "true";
const LOGIN_URL = process.env.NEXT_PUBLIC_LOGIN_URL || "/login";

const AuthContext = createContext<{ userId: string | null }>({ userId: null });

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const storedUserId = sessionStorage.getItem("user_id");

    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      DEV_MODE ? 
        router.replace(
          `http://localhost:3000/auth/callback?token=${process.env.NEXT_PUBLIC_DEV_TOKEN}`,
        )
      : 
        router.replace(`${LOGIN_URL}\?redirect=${window.location.href}`);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ userId }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
