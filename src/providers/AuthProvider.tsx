"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { fullLangList } from "../constants/languages"
import { useRouter } from "next/navigation";
import {
  DEV_MODE,
  DEV_TOKEN,
  DEV_USER_ID,
  DEV_USER_TYPE,
  getCallbackPath,
  getVerifyApiUrl,
  normalizePath,
  isSafeRelativePath,
  computeNormalizedNextFromHere,
  extractTokenFromCurrentUrl,
  peelTokenFromNext,
  cleanTokenArtifactsFromUrl,
} from "@/utils/auth-routing";

function getValidOriginalUrl(): string | null {
  const raw = localStorage.getItem("originalUrl");
  const activePath = localStorage.getItem("activePath");

  if (!raw || !activePath) return null;

  const parts = raw.split("/");
  // e.g. "/en/ufli/modules" → ["", "en", "ufli", "modules"]

  const langKeys = Object.keys(fullLangList);
  const langIndex = parts.findIndex((p) => langKeys.includes(p));
  if (langIndex === -1) return null;

  const subpathIndex = langIndex + 1;

  // Update old subpath with active path if they are not the same
  if (parts[subpathIndex] !== activePath) {
    parts[subpathIndex] = activePath;
  }

  // remove accidental empty segments except leading ""
  const normalizedParts = parts.filter((p, i) => !(i !== 0 && p === ""));
  let fixedPath = normalizedParts.join("/");
  if (!fixedPath.startsWith("/")) fixedPath = "/" + fixedPath;

  return fixedPath;
}

type AuthCtx = { userId: string | null; userType: string | null; loading: boolean };
const AuthContext = createContext<AuthCtx>({ userId: null, userType: null, loading: true });

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({
  children,
  initialUserId,
  initialUserType,
  landingPath,
}: {
  children: React.ReactNode;
  initialUserId: string;
  initialUserType: string;
  landingPath: string;
}) {
  const [userId, setUserId] = useState<string | null>(initialUserId);
  const [userType, setUserType] = useState<string | null>(initialUserType);
  const [loading] = useState(false);

  useEffect(() => {
    localStorage.setItem("user_id", initialUserId);
  }, [initialUserId]);

  useEffect(() => {
    localStorage.setItem("originalUrl", landingPath);
  }, [landingPath]);

  const value = useMemo(() => ({ userId, userType, loading }), [userId, userType, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
