"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { spreadIndex } from "./spreads";

// The page the book is open at. A project opens as a sheet over the book and
// has its own address, but the book underneath hasn't turned: keep the last one.
export function useSpreadPath() {
  const pathname = usePathname();
  const [last, setLast] = useState(pathname);
  if (pathname !== last && spreadIndex(pathname) >= 0) setLast(pathname);
  return spreadIndex(pathname) >= 0 ? pathname : last;
}
