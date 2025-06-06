"use client";

import { useEffect } from "react";

export const SubpathTracker = () => {
  useEffect(() => {
    const pathSegments = window.location.pathname.split("/").filter(Boolean);

    if (pathSegments.length >= 1) {
      let subpath = "";

      if (process.env.NODE_ENV === "development") {
        // e.g. /ufli/en-ca/... → "ufli"
        subpath = pathSegments[0];
      } else {
        // e.g. /en-ca/ufli/... → "ufli"
        if (pathSegments.length >= 2) {
          subpath = pathSegments[1];
        }
      }

      if (subpath) {
        localStorage.setItem("activeSubpath", subpath);
      }
    }
  }, []);

  return null;
};
