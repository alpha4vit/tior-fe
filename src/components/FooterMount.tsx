"use client";

import { usePathname } from "next/navigation";
import { Footer } from "./Footer";

const HIDDEN_PREFIXES = ["/admin", "/v1", "/v2", "/v3", "/calculator"];

export function FooterMount() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }
  return <Footer />;
}
