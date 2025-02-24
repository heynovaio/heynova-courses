"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext<{ userId: string | null }>({ userId: null });

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const storedUserId = sessionStorage.getItem("user_id");

    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      //go to login page, using the root url
      router.replace(
        `http://localhost:3000/auth/callback?user_id=recm6M3Q4p5nenI7Z`,
      );
    }
  }, []);

  return (
    <AuthContext.Provider value={{ userId }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
