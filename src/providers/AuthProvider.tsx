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

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const bootstrapped = useRef(false);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;

    let next =
      new URL(window.location.href).searchParams.get("next") ||
      getValidOriginalUrl() ||
      computeNormalizedNextFromHere() ||
      "/";
    next = normalizePath(next);
    localStorage.setItem("originalUrl", next);

    let storedUserId = localStorage.getItem("user_id");
    let storedUserType = localStorage.getItem("user_type");
    if ((storedUserId && !storedUserType) || (!storedUserId && storedUserType)) {
      localStorage.removeItem("user_id");
      localStorage.removeItem("user_type");
      storedUserId = null;
      storedUserType = null;
    }

    const { token: rescuedToken, repairedParams } = extractTokenFromCurrentUrl();
    let token = rescuedToken;

    if (repairedParams) {
      const here = new URL(window.location.href);
      const newPath = normalizePath(
        here.pathname + (repairedParams.toString() ? `?${repairedParams.toString()}` : "") + (here.hash || "")
      );
      window.history.replaceState({}, "", newPath);
    }

    if (!token) {
      const fromNext = peelTokenFromNext(new URL(window.location.href).searchParams.get("next"));
      if (fromNext.token) {
        token = fromNext.token;
        next = fromNext.next || next;
      }
    }

    const stripTokenFromUrl = () => cleanTokenArtifactsFromUrl();

    const gotoNext = () => {
      const fallback = normalizePath(localStorage.getItem("originalUrl") || "/");
      const dest = (isSafeRelativePath(next) && next) || (isSafeRelativePath(fallback) && fallback) || "/";
      router.replace(dest);
    };

    const setSessionAndProceed = (uid: string, utype: string) => {
      localStorage.setItem("user_id", uid);
      localStorage.setItem("user_type", utype);
      setUserId(uid);
      setUserType(utype);
      stripTokenFromUrl();
      gotoNext();
    };

    if (token && DEV_MODE && DEV_TOKEN && token === DEV_TOKEN) {
      const uid = DEV_USER_ID || "recmockUser123";
      const utype = DEV_USER_TYPE || "teacher";
      if (!storedUserId || !storedUserType || storedUserId !== uid || storedUserType !== utype) {
        setSessionAndProceed(uid, utype);
      } else {
        stripTokenFromUrl();
        gotoNext();
      }
      setLoading(false);
      return;
    }

    if (token) {
      const verifyUrl = getVerifyApiUrl();
      fetch(verifyUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          const tokUserId: string | undefined = data?.user?.user_id;
          const tokUserType: string | undefined = data?.user?.table || data?.user?.user_type;
          const valid = Boolean(data?.valid && tokUserId && tokUserType);

          if (!valid) {
            if (storedUserId && storedUserType) {
              setUserId(storedUserId);
              setUserType(storedUserType);
              stripTokenFromUrl();
              gotoNext();
              return;
            }
            router.replace(`${getCallbackPath()}?next=${encodeURIComponent(next)}`);
            return;
          }

          if (!storedUserId || !storedUserType) {
            setSessionAndProceed(tokUserId!, tokUserType!);
            return;
          }

          if (storedUserId !== tokUserId || storedUserType !== tokUserType) {
            setSessionAndProceed(tokUserId!, tokUserType!);
            return;
          }

          setUserId(storedUserId);
          setUserType(storedUserType);
          stripTokenFromUrl();
          gotoNext();
        })
        .catch(() => {
          if (storedUserId && storedUserType) {
            setUserId(storedUserId);
            setUserType(storedUserType);
            stripTokenFromUrl();
            gotoNext();
            return;
          }
          router.replace(`${getCallbackPath()}?next=${encodeURIComponent(next)}`);
        })
        .finally(() => setLoading(false));

      return;
    }

    if (storedUserId && storedUserType) {
      setUserId(storedUserId);
      setUserType(storedUserType);
      setLoading(false);
      return;
    }

    router.replace(`${getCallbackPath()}?next=${encodeURIComponent(next)}`);
    setLoading(false);
  }, [router]);

  const value = useMemo(() => ({ userId, userType, loading }), [userId, userType, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
