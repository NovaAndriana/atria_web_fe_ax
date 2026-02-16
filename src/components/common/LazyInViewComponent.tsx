"use client";

import { useInViewLazy } from "@/hooks/use-in-view-lazy";
import { cn } from "@/lib/utils";
import { useRef } from "react";

export default function LazyInViewComponent({
  children,
  className,
  once = false,
}: {
  children: React.ReactNode;
  className?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInViewLazy(ref, {
    once,
  });
  return (
    <div ref={ref} className={cn("w-full min-h-72", className)}>
      {isInView && children}
    </div>
  );
}
