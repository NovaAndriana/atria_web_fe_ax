"use client";

import { useEffect, useState } from "react";

export const useInViewLazy = (
  ref: React.RefObject<HTMLElement | null>,
  options: { once?: boolean } = {}
) => {
  const [mounted, setMounted] = useState(false);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (options.once && isInView) return; // Skip updates if once is true and already in view
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [ref, mounted, isInView, options.once]);

  return mounted && isInView;
};
