"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const Breadcrumb = () => {
  const pathName = usePathname();
  const pathSegments = pathName.split("/").filter(Boolean);
  console.log("Breadcrumb:", pathSegments);
  return (
    <div>
      <p>{pathSegments}</p>
    </div>
  );
};
