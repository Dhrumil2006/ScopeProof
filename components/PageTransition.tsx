"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hasMountedRef = useRef(false);

  useEffect(() => {
    hasMountedRef.current = true;
  }, []);

  return (
    <div
      key={pathname}
      className={hasMountedRef.current ? "animate-page-enter flex-1" : "flex-1"}
    >
      {children}
    </div>
  );
}
