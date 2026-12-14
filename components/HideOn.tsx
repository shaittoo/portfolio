"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Renders its children on every page except the ones listed, e.g. no "contact me" pitch on the contact page itself. */
export default function HideOn({ paths, children }: { paths: string[]; children: ReactNode }) {
  const pathname = usePathname();
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ? null : children;
}
