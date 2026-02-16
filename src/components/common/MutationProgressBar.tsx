"use client";

import { useIsMutating } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

export default function MutationProgressBar() {
  const isMutating = useIsMutating();
  const barRef = useRef<HTMLDivElement>(null);

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!barRef.current) {
      return;
    }
    if (isMutating > 0) {
      setIsVisible(true);

      barRef.current.style.transform = "scaleX(0)";

      const timer = setTimeout(() => {
        if (barRef.current) {
          barRef.current.style.transform = "scaleX(0.95)";
        }
      }, 100);
      return () => clearTimeout(timer);
    } else if (isVisible) {
      barRef.current.style.transform = "scaleX(1)";

      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isMutating, isVisible]);

  return (
    <div
      ref={barRef}
      className="fixed top-0 left-0 h-1 z-[99] bg-sunshine-800 shadow-lg shadow-sky-500/50 origin-left w-full"
      style={{
        opacity: isVisible ? 1 : 0,
        transition: `transform 400ms ease-out, opacity 300ms ease-in-out`,
      }}
    />
  );
}
