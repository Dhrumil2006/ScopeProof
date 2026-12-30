"use client";

import { LazyMotion } from "framer-motion";

const loadMotionFeatures = () =>
  import("@/lib/motionFeatures").then((mod) => mod.default);

export function MotionLazy({ children }: { children: React.ReactNode }) {
  return <LazyMotion features={loadMotionFeatures}>{children}</LazyMotion>;
}
