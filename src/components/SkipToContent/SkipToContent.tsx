import Link from "next/link";
import React from "react";

export const SkipToContent = () => {
  return (
    // TODO: Add label to Prismic
    <Link
      href="#main-content"
      className="bg-secondary text-white rounded p-2 text-center transition-transform duration-300 transform -translate-y-full -translate-x-1/2 fixed left-1/2 z-[100] focus:translate-y-0 overflow-hidden hidden focus:block print:hidden"
      tabIndex={1}
    >
      Skip to Content
    </Link>
  );
};
