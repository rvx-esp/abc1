"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "./track";

export function AnalyticsTracker() {
  const path = usePathname();
  useEffect(() => {
    track("visit");
    if (/^\/products\/[^/]+$/.test(path)) track("product");
    if (path === "/checkout") track("checkout");
  }, [path]);
  return null;
}
