"use client";
import { useEffect, useState } from "react";

export const useActiveAnchor = (
  anchorIds: { id: string }[],
  offset: number = 0,
) => {
  const [activeAnchor, setActiveAnchor] = useState<string | null>(null);

  // Effect to detect the active anchor on scroll
  useEffect(() => {
    const handleScroll = () => {
      const anchors = anchorIds.map((anchor) => {
        const element = document.getElementById(anchor.id);
        if (element) {
          const rect = element.getBoundingClientRect();
          return { id: anchor.id, top: rect.top };
        }
        return null;
      });

      const closestAnchor = anchors.reduce((closest, anchor) => {
        if (
          anchor &&
          anchor.top >= 0 &&
          anchor.top < (closest?.top || Infinity)
        ) {
          return anchor;
        }
        return closest;
      }, null);

      if (closestAnchor) {
        setActiveAnchor(closestAnchor.id);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [anchorIds, offset]);

  // Effect to detect the active anchor on initial load
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) {
      setActiveAnchor(hash);
    }
  }, []);

  return activeAnchor;
};
